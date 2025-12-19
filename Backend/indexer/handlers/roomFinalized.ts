import { pool } from '../../lib/db';
import { redis } from '../../lib/redis';

export async function handleRoomFinalized(log: any) {
  const { roomId, winner, payout, finalizer, reward } = log.args;
  
  const roomData = await redis.get(`room:${roomId}`);
  if (!roomData) return;
  
  const room = JSON.parse(roomData);
  
  // Save to Postgres
  await pool.query(
    `INSERT INTO rooms (id, creator, room_type, current_king, current_bid, total_pot, 
                        finalized, started, created_block, winner, payout)
     VALUES ($1, $2, $3, $4, $5, $6, true, $7, $8, $9, $10)`,
    [
      roomId.toString(),
      room.creator,
      room.roomType,
      room.currentKing,
      room.currentBid,
      room.totalPot,
      room.started,
      room.createdBlock,
      winner,
      payout.toString(),
    ]
  );
  
  // Save participants
  const participants = await redis.sMembers(`room:${roomId}:participants`);
  for (const addr of participants) {
    await pool.query(
      `INSERT INTO participants (room_id, address) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
      [roomId.toString(), addr]
    );
  }
  
  // Remove from Redis
  await redis.del(`room:${roomId}`);
  await redis.del(`room:${roomId}:participants`);
  await redis.sRem('rooms:active', roomId.toString());
  
  await redis.publish(`room:${roomId}`, JSON.stringify({
    type: 'FINALIZED',
    roomId: roomId.toString(),
    winner,
    payout: payout.toString(),
  }));
  
  console.log(`Room finalized and moved to Postgres: ${roomId}`);
}