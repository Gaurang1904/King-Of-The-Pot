import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";
import { Server } from "socket.io";
import { createServer } from "http";
import { pool } from "../lib/db";
import { redis, connectRedis } from "../lib/redis";

const app = express();
const server = createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

app.use(cors());
app.use(express.json());

/* ---------------- ACTIVE ROOMS (REDIS) ---------------- */

app.get("/rooms/active", async (_, res) => {
  try {
    const roomIds = await redis.sMembers("rooms:active");

    const rooms = await Promise.all(
      roomIds.map(async (id) => {
        const data = await redis.get(`room:${id}`);
        return data ? JSON.parse(data) : null;
      })
    );

    const formattedRooms = rooms.filter(Boolean).map((room) => ({
      ...room,
      createdAt: new Date(room.createdAt).toISOString(),
    }));

    res.json(formattedRooms);
  } catch (error) {
    console.error("Error fetching active rooms:", error);
    res.status(500).json({ error: "Failed to fetch active rooms" });
  }
});

/* ---------------- FINALIZED ROOMS ---------------- */

app.get("/rooms/finalized", async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit as string) || 50, 100);
    const offset = parseInt(req.query.offset as string) || 0;

    const result = await pool.query(
      `SELECT DISTINCT room_id, MAX(block_number) as block_number 
       FROM room_finalized_events 
       GROUP BY room_id 
       ORDER BY MAX(block_number) DESC 
       LIMIT $1 OFFSET $2`,
      [limit, offset]
    );

    const roomIds = result.rows.map((row) => row.room_id);

    const rooms = await Promise.all(
      roomIds.map(async (id) => {
        const data = await redis.get(`room:${id}`);
        if (!data) return null;

        const room = JSON.parse(data);

        const finalizeData = await pool.query(
          `SELECT winner, payout, finalizer, finalizer_reward, block_time 
           FROM room_finalized_events 
           WHERE room_id = $1`,
          [id]
        );

        if (finalizeData.rows.length > 0) {
          const finalize = finalizeData.rows[0];
          return {
            ...room,
            winner: finalize.winner,
            payout: finalize.payout,
            finalizer: finalize.finalizer,
            finalizerReward: finalize.finalizer_reward,
            finalizedAt: finalize.block_time
              ? new Date(finalize.block_time).toISOString()
              : null,
            createdAt: new Date(room.createdAt).toISOString(),
          };
        }

        return null;
      })
    );

    res.json(rooms.filter(Boolean));
  } catch (error) {
    console.error("Error fetching finalized rooms:", error);
    res.status(500).json({ error: "Failed to fetch finalized rooms" });
  }
});

/* ---------------- CANCELLED ROOMS ---------------- */

app.get("/rooms/cancelled", async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit as string) || 50, 100);
    const offset = parseInt(req.query.offset as string) || 0;

    const result = await pool.query(
      `SELECT DISTINCT room_id, MAX(block_number) as block_number 
       FROM room_cancelled_events 
       GROUP BY room_id 
       ORDER BY MAX(block_number) DESC 
       LIMIT $1 OFFSET $2`,
      [limit, offset]
    );

    const roomIds = result.rows.map((row) => row.room_id);

    const rooms = await Promise.all(
      roomIds.map(async (id) => {
        const data = await redis.get(`room:${id}`);
        if (!data) return null;

        const room = JSON.parse(data);

        const cancelData = await pool.query(
          `SELECT creator, refund, block_time 
           FROM room_cancelled_events 
           WHERE room_id = $1`,
          [id]
        );

        if (cancelData.rows.length > 0) {
          const cancel = cancelData.rows[0];
          return {
            ...room,
            refund: cancel.refund,
            cancelledAt: cancel.block_time
              ? new Date(cancel.block_time).toISOString()
              : null,
            createdAt: new Date(room.createdAt).toISOString(),
          };
        }

        return null;
      })
    );

    res.json(rooms.filter(Boolean));
  } catch (error) {
    console.error("Error fetching cancelled rooms:", error);
    res.status(500).json({ error: "Failed to fetch cancelled rooms" });
  }
});

/* ---------------- ROOM DETAILS (REDIS) ---------------- */

app.get("/rooms/:id", async (req, res) => {
  try {
    const roomId = req.params.id;
    const data = await redis.get(`room:${roomId}`);

    if (!data) {
      return res.status(404).json({ error: "Room not found" });
    }

    const room = JSON.parse(data);
    res.json({
      ...room,
      createdAt: new Date(room.createdAt).toISOString(),
    });
  } catch (error) {
    console.error("Error fetching room:", error);
    res.status(500).json({ error: "Failed to fetch room" });
  }
});

/* ---------------- ROOM TIMELINE (EVENTS) ---------------- */

app.get("/rooms/:id/events", async (req, res) => {
  try {
    const roomId = req.params.id;

    const queries = await Promise.all([
      pool.query(`SELECT * FROM room_created_events WHERE room_id = $1`, [
        roomId,
      ]),
      pool.query(`SELECT * FROM room_started_events WHERE room_id = $1`, [
        roomId,
      ]),
      pool.query(
        `SELECT * FROM new_king_events WHERE room_id = $1 ORDER BY block_number ASC`,
        [roomId]
      ),
      pool.query(
        `SELECT * FROM king_dethroned_events WHERE room_id = $1 ORDER BY block_number ASC`,
        [roomId]
      ),
      pool.query(`SELECT * FROM room_finalized_events WHERE room_id = $1`, [
        roomId,
      ]),
      pool.query(`SELECT * FROM room_cancelled_events WHERE room_id = $1`, [
        roomId,
      ]),
    ]);

    const events = queries
      .flatMap((q) => q.rows)
      .sort((a, b) => a.block_number - b.block_number)
      .map((event) => ({
        ...event,
        block_time: event.block_time
          ? new Date(event.block_time).toISOString()
          : null,
      }));

    res.json(events);
  } catch (error) {
    console.error("Error fetching room events:", error);
    res.status(500).json({ error: "Failed to fetch room events" });
  }
});

/* ---------------- USER WITHDRAWALS ---------------- */

app.get("/users/:address/pending-withdrawal", async (req, res) => {
  try {
    const address = req.params.address.toLowerCase();
    const pending = await redis.get(`withdrawal:${address}`);
    res.json({
      address,
      pendingWithdrawal: pending || "0",
    });
  } catch (error) {
    console.error("Error fetching pending withdrawal:", error);
    res.status(500).json({ error: "Failed to fetch pending withdrawal" });
  }
});

/* ---------------- USER HISTORY (EVENTS) ---------------- */

app.get("/users/:address/history", async (req, res) => {
  try {
    const address = req.params.address.toLowerCase();

    const [wins, losses, withdrawals] = await Promise.all([
      pool.query(
        `SELECT * FROM room_finalized_events WHERE LOWER(winner) = $1 ORDER BY block_time DESC`,
        [address]
      ),
      pool.query(
        `SELECT * FROM king_dethroned_events WHERE LOWER(old_king) = $1 ORDER BY block_time DESC`,
        [address]
      ),
      pool.query(
        `SELECT * FROM withdrawal_claimed_events WHERE LOWER(user_address) = $1 ORDER BY block_time DESC`,
        [address]
      ),
    ]);

    res.json({
      address,
      wins: wins.rows.map((row) => ({
        ...row,
        block_time: row.block_time
          ? new Date(row.block_time).toISOString()
          : null,
      })),
      losses: losses.rows.map((row) => ({
        ...row,
        block_time: row.block_time
          ? new Date(row.block_time).toISOString()
          : null,
      })),
      withdrawals: withdrawals.rows.map((row) => ({
        ...row,
        block_time: row.block_time
          ? new Date(row.block_time).toISOString()
          : null,
      })),
      totalWins: wins.rows.length,
      totalLosses: losses.rows.length,
      totalWithdrawals: withdrawals.rows.length,
    });
  } catch (error) {
    console.error("Error fetching user history:", error);
    res.status(500).json({ error: "Failed to fetch user history" });
  }
});

/* ---------------- USER CREATOR STATS ---------------- */

app.get("/users/:address/creator-stats", async (req, res) => {
  try {
    const address = req.params.address.toLowerCase();

    const [created, finalized] = await Promise.all([
      pool.query(
        `SELECT room_id FROM room_created_events WHERE LOWER(creator) = $1`,
        [address]
      ),
      pool.query(
        `SELECT rfe.room_id, rfe.payout
         FROM room_finalized_events rfe
         JOIN room_created_events rce ON rfe.room_id = rce.room_id
         WHERE LOWER(rce.creator) = $1`,
        [address]
      ),
    ]);

    const roomIds = created.rows.map((r) => r.room_id);
    const rooms = await Promise.all(
      roomIds.map(async (id) => {
        const data = await redis.get(`room:${id}`);
        if (!data) return null;

        const room = JSON.parse(data);

        let rake_earned = "0";
        const finalizedRoom = finalized.rows.find((r) => r.room_id === id);
        if (finalizedRoom && room.totalPot) {
          const totalPot = BigInt(room.totalPot);
          const rakeAmount = (totalPot * 3n) / 100n;

          const maxRewards: { [key: number]: bigint } = {
            0: 50_000000n,
            1: 100_000000n,
            2: 500_000000n,
          };

          const cap = maxRewards[room.roomType] || 0n;
          rake_earned = (rakeAmount > cap ? cap : rakeAmount).toString();
        }

        return {
          id,
          roomId: id,
          totalPot: room.totalPot || "0",
          state: room.state,
          roomType: room.roomType,
          creator: room.creator,
          createdAt: room.createdAt,
          rake_earned,
        };
      })
    );

    const activeRooms = rooms.filter((r) => r && r.state === "ACTIVE").length;
    const finalizedRooms = finalized.rows.length;

    const totalRakeEarned = rooms.filter(Boolean).reduce((sum, room) => {
      if (!room) return sum;
      return sum + BigInt(room.rake_earned || "0");
    }, 0n);

    res.json({
      totalRoomsCreated: roomIds.length,
      activeRooms,
      finalizedRooms,
      totalRakeEarned: totalRakeEarned.toString(),
      rooms: rooms.filter(Boolean),
    });
  } catch (error) {
    console.error("Error fetching creator stats:", error);
    res.status(500).json({ error: "Failed to fetch creator stats" });
  }
});

/* ---------------- USER PARTICIPANT STATS ---------------- */

app.get("/users/:address/participant-stats", async (req, res) => {
  try {
    const address = req.params.address.toLowerCase();

    const [wins, losses, activeRooms] = await Promise.all([
      pool.query(
        `SELECT room_id, payout FROM room_finalized_events WHERE LOWER(winner) = $1`,
        [address]
      ),
      pool.query(
        `SELECT room_id, loss FROM king_dethroned_events WHERE LOWER(old_king) = $1`,
        [address]
      ),
      pool.query(
        `SELECT nke.room_id 
         FROM new_king_events nke
         LEFT JOIN room_finalized_events rfe ON nke.room_id = rfe.room_id
         WHERE LOWER(nke.king) = $1 AND rfe.room_id IS NULL
         GROUP BY nke.room_id`,
        [address]
      ),
    ]);

    const totalWinnings = wins.rows.reduce(
      (sum, row) => sum + BigInt(row.payout || "0"),
      0n
    );

    const activeRoomDetails = await Promise.all(
      activeRooms.rows.map(async (r) => {
        const data = await redis.get(`room:${r.room_id}`);
        return data ? { ...JSON.parse(data), id: r.room_id } : null;
      })
    );

    res.json({
      totalRoomsParticipated: wins.rows.length + losses.rows.length,
      wins: wins.rows.length,
      dethronements: losses.rows.length,
      currentlyIn: activeRooms.rows.length,
      totalWinnings: totalWinnings.toString(),
      winHistory: wins.rows,
      lossHistory: losses.rows,
      activeRooms: activeRoomDetails.filter(Boolean),
    });
  } catch (error) {
    console.error("Error fetching participant stats:", error);
    res.status(500).json({ error: "Failed to fetch participant stats" });
  }
});

/* ---------------- HEALTH CHECK ---------------- */

app.get("/health", async (_, res) => {
  try {
    await pool.query("SELECT 1");
    await redis.ping();
    res.json({
      status: "healthy",
      postgres: "connected",
      redis: "connected",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Health check failed:", error);
    res.status(503).json({
      status: "unhealthy",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
});

/* ---------------- SOCKETS ---------------- */

io.on("connection", (socket) => {
  console.log(`Socket connected: ${socket.id}`);

  socket.on("subscribe", (roomId) => {
    socket.join(`room:${roomId}`);
    console.log(`Socket ${socket.id} subscribed to room:${roomId}`);
  });

  socket.on("unsubscribe", (roomId) => {
    socket.leave(`room:${roomId}`);
    console.log(`Socket ${socket.id} unsubscribed from room:${roomId}`);
  });

  socket.on("disconnect", () => {
    console.log(`Socket disconnected: ${socket.id}`);
  });
});

/* ---------------- REDIS → SOCKET ---------------- */

async function startServer() {
  await connectRedis();

  const sub = redis.duplicate();
  await sub.connect();

  sub.pSubscribe("room:*", (message, channel) => {
    try {
      const roomId = channel.split(":")[1];
      const update = JSON.parse(message);
      io.to(`room:${roomId}`).emit("update", update);
      console.log(`Broadcasting to room:${roomId}`, update.type);
    } catch (error) {
      console.error("Error broadcasting message:", error);
    }
  });

  const PORT = process.env.PORT || 3000;
  server.listen(PORT, () => console.log(`API running on ${PORT}`));
}

startServer().catch((err) => {
  console.error("Server failed to start:", err);
  process.exit(1);
});
