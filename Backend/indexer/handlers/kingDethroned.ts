import { redis } from '../../lib/redis';

export async function handleKingDethroned(log: any) {
  const { roomId, oldKing, refund, loss } = log.args;
  
  const roomData = await redis.get(`room:${roomId}`);
  if (!roomData) return;
  
  const room = JSON.parse(roomData);
  room.totalPot = (BigInt(room.totalPot) + loss).toString();
  
  await redis.setex(`room:${roomId}`, 7200, JSON.stringify(room));
  
  await redis.publish(`room:${roomId}`, JSON.stringify({
    type: 'KING_DETHRONED',
    oldKing,
    refund: refund.toString(),
  }));
  
  console.log(`King dethroned: ${roomId}`);
}