import { redis } from '../../lib/redis';
import { pool } from '../../lib/db';

export async function handleKingDethroned(log: any) {
  const { roomId, oldKing, refund, loss } = log.args;
  
  // Save dethronement to database immediately
  await pool.query(
    `INSERT INTO dethronements (room_id, player, refund, loss, timestamp) 
     VALUES ($1, $2, $3, $4, NOW())`,
    [roomId.toString(), oldKing, refund.toString(), loss.toString()]
  );
  
  await redis.publish(`room:${roomId}`, JSON.stringify({
    type: 'KING_DETHRONED',
    roomId: roomId.toString(),
    oldKing,
    refund: refund.toString(),
  }));
  
  console.log(`King dethroned: ${roomId}`);
}