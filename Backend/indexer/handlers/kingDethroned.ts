import { redis } from '../../lib/redis';

export async function handleKingDethroned(log: any) {
  const { roomId, oldKing, refund } = log.args;
  
  await redis.publish(`room:${roomId}`, JSON.stringify({
    type: 'KING_DETHRONED',
    roomId: roomId.toString(),
    oldKing,
    refund: refund.toString(),
  }));
  
  console.log(`King dethroned: ${roomId}`);
}