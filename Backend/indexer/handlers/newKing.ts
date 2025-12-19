import { redis } from "../../lib/redis";
import { pool } from '../../lib/db'; 

export async function handleNewKing(log: any) {
  const { roomId, king, bid, expiryBlock } = log.args;

  const roomData = await redis.get(`room:${roomId}`);
  if (!roomData) {
    console.error(`Room ${roomId} not found in Redis for NewKing event`);
    return;
  }

  const room = JSON.parse(roomData);

  const oldBid = BigInt(room.currentBid || "0");
  const newBid = BigInt(bid.toString());
  const totalPot = BigInt(room.totalPot || "0");

  room.currentKing = king;
  room.currentBid = newBid.toString();
  room.totalPot = (totalPot + newBid - oldBid).toString();
  room.expiryBlock = expiryBlock.toString();

  console.log(
    `Updating room ${roomId} - New King: ${king}, Bid: ${newBid.toString()}`
  );
  console.log(`Room data before save:`, JSON.stringify(room));

  await redis.set(`room:${roomId}`, JSON.stringify(room), { EX: 7200 });
  await redis.sAdd(`room:${roomId}:participants`, king);

  await redis.publish(
    `room:${roomId}`,
    JSON.stringify({
      type: "NEW_KING",
      roomId: roomId.toString(),
      king,
      bid: newBid.toString(),
      expiryBlock: expiryBlock.toString(),
      started: true,
    })
  );

  // After saving to Redis
  await pool.query(
    `INSERT INTO bids (room_id, player, amount) VALUES ($1, $2, $3)`,
    [roomId.toString(), king, newBid.toString()]
  );

  console.log(`New king: ${roomId}`);
}
