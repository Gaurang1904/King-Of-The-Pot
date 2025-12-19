import dotenv from "dotenv";
dotenv.config();
import express from "express";
import cors from "cors";
import { Server } from "socket.io";
import { createServer } from "http";
import { pool, roomConfigs } from "../lib/db";
import { redis } from "../lib/redis";
import { connectRedis } from "../lib/redis";

const app = express();
const server = createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

app.use(cors());
app.use(express.json());

// Get active rooms (from Redis)
app.get("/rooms/active", async (req, res) => {
  const roomIds = await redis.sMembers("rooms:active");
  const rooms = await Promise.all(
    roomIds.map(async (id) => {
      const data = await redis.get(`room:${id}`);
      return data ? JSON.parse(data) : null;
    })
  );
  res.json(rooms.filter(Boolean));
});

// Get finalized rooms (from Postgres)
app.get("/rooms/finalized", async (req, res) => {
  const result = await pool.query(
    "SELECT * FROM rooms WHERE finalized = true ORDER BY created_at DESC LIMIT 50"
  );
  res.json(result.rows);
});

// Get room by ID (Redis first, fallback Postgres)
app.get("/rooms/:id", async (req, res) => {
  const data = await redis.get(`room:${req.params.id}`);

  if (data) {
    return res.json(JSON.parse(data));
  }

  const result = await pool.query("SELECT * FROM rooms WHERE id = $1", [
    req.params.id,
  ]);
  if (result.rows.length === 0)
    return res.status(404).json({ error: "Room not found" });

  res.json(result.rows[0]);
});

// Get min next bid
app.get("/rooms/:id/min-bid", async (req, res) => {
  const data = await redis.get(`room:${req.params.id}`);
  if (!data) return res.status(404).json({ error: "Room not found" });

  const room = JSON.parse(data);
  const config = roomConfigs[room.roomType];

  if (!room.started) {
    return res.json({ minBid: config.seedAmount });
  }

  const minBid = (
    (BigInt(room.currentBid) * BigInt(config.stepBps)) /
    BigInt(10000)
  ).toString();
  res.json({ minBid });
});

// Get user stats (creator stats)
app.get("/users/:address/creator-stats", async (req, res) => {
  const address = req.params.address.toLowerCase();

  try {
    // Get all rooms created by user
    const createdRooms = await pool.query(
      `SELECT 
        id, room_type, total_pot, finalized, started, winner, payout, created_at,
        CASE 
          WHEN finalized THEN (total_pot::numeric * 0.05)::bigint
          ELSE 0
        END as rake_earned
      FROM rooms 
      WHERE LOWER(creator) = $1 
      ORDER BY created_at DESC`,
      [address]
    );

    // Get active rooms from Redis
    const activeRoomIds = await redis.sMembers("rooms:active");
    const activeRooms = [];

    for (const id of activeRoomIds) {
      const data = await redis.get(`room:${id}`);
      if (data) {
        const room = JSON.parse(data);
        if (room.creator.toLowerCase() === address) {
          activeRooms.push(room);
        }
      }
    }

    res.json({
      totalRoomsCreated: createdRooms.rows.length,
      activeRooms: activeRooms.length,
      finalizedRooms: createdRooms.rows.filter((r) => r.finalized).length,
      totalRakeEarned: createdRooms.rows
        .reduce((sum, r) => sum + BigInt(r.rake_earned || 0), BigInt(0))
        .toString(),
      rooms: createdRooms.rows,
      activeRoomsList: activeRooms,
    });
  } catch (error) {
    console.error('Error fetching creator stats:', error);
    res.status(500).json({ error: 'Failed to fetch creator stats' });
  }
});

// Get user stats (participant stats)
app.get("/users/:address/participant-stats", async (req, res) => {
  const address = req.params.address.toLowerCase();

  try {
    // Get dethronements (live losses)
    let dethronements;
    try {
      dethronements = await pool.query(
        `SELECT d.*, r.room_type, r.total_pot, r.finalized 
         FROM dethronements d
         LEFT JOIN rooms r ON d.room_id = r.id::text
         WHERE LOWER(d.player) = $1
         ORDER BY d.timestamp DESC`,
        [address]
      );
    } catch (err) {
      console.error('Dethronements query error:', err);
      dethronements = { rows: [] }; // Return empty if fails
    }

    // Get all rooms user participated in
    const participatedRooms = await pool.query(
      `SELECT DISTINCT r.* 
      FROM rooms r
      INNER JOIN participants p ON r.id = p.room_id
      WHERE LOWER(p.address) = $1
      ORDER BY r.created_at DESC`,
      [address]
    );

    // Calculate wins
    const wins = participatedRooms.rows.filter(
      (r) => r.finalized && r.winner?.toLowerCase() === address
    );
    
    const totalWinnings = wins.reduce(
      (sum, r) => sum + BigInt(r.payout || 0),
      BigInt(0)
    );

    // Calculate total losses from dethronements
    const totalLosses = dethronements.rows.reduce(
      (sum, d) => sum + BigInt(d.loss || 0),
      BigInt(0)
    );

    // Get current active rooms
    const activeRoomIds = await redis.sMembers("rooms:active");
    const currentlyIn = [];

    for (const id of activeRoomIds) {
      const participants = await redis.sMembers(`room:${id}:participants`);
      if (participants.some((p) => p.toLowerCase() === address)) {
        const data = await redis.get(`room:${id}`);
        if (data) currentlyIn.push(JSON.parse(data));
      }
    }

    res.json({
      totalRoomsParticipated: participatedRooms.rows.length,
      wins: wins.length,
      dethronements: dethronements.rows.length,
      currentlyIn: currentlyIn.length,
      totalWinnings: totalWinnings.toString(),
      totalLosses: totalLosses.toString(),
      winHistory: wins,
      lossHistory: dethronements.rows,
      activeRooms: currentlyIn,
    });
  } catch (error: any) {
    console.error('Error fetching participant stats:', error);
    res.status(500).json({ error: 'Failed to fetch participant stats', details: error.message });
  }
});

// WebSocket
io.on("connection", (socket) => {
  socket.on("subscribe", (roomId) => socket.join(`room:${roomId}`));
  socket.on("unsubscribe", (roomId) => socket.leave(`room:${roomId}`));
});

// Redis pubsub → WebSocket
async function startServer() {
  await connectRedis();
  const subscriber = redis.duplicate();
  await subscriber.connect();
  subscriber.pSubscribe("room:*", (message, channel) => {
    const data = JSON.parse(message);
    const roomId = channel.split(":")[1];
    io.to(`room:${roomId}`).emit("update", data);
  });

  const PORT = process.env.PORT || 3000;
  server.listen(PORT, () => console.log(`API on ${PORT}`));
}

startServer();
