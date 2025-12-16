import { redis } from '../../lib/redis';

export async function handleNewKing(log: any) {
  const { roomId, king, bid, expiryBlock } = log.args;
  
  const roomData = await redis.get(`room:${roomId}`);
  if (!roomData) return;
  
  const room = JSON.parse(roomData);
  room.currentKing = king;
  room.currentBid = bid.toString();
  room.expiryBlock = expiryBlock.toString();
  
  await redis.setex(`room:${roomId}`, 7200, JSON.stringify(room));
  await redis.sadd(`room:${roomId}:participants`, king);
  
  await redis.publish(`room:${roomId}`, JSON.stringify({
    type: 'NEW_KING',
    king,
    bid: bid.toString(),
    expiryBlock: expiryBlock.toString(),
  }));
  
  console.log(`New king: ${roomId}`);
}