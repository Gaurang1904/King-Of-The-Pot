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
