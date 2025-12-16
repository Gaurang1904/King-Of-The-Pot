import { redis } from '../../lib/redis';

export async function handleNewKing(log: any) {
  const { roomId, king, bid, expiryBlock } = log.args;
  
  const roomData = await redis.get(`room:${roomId}`);
  if (!roomData) return;
  
  const room = JSON.parse(roomData);
  room.currentKing = king;
  room.currentBid = bid.toString();
  room.expiryBlock = expiryBlock.toString();
  
  await redis.set(`room:${roomId}`, JSON.stringify(room), { EX: 7200 });
  await redis.sAdd(`room:${roomId}:participants`, king);
  
  await redis.publish(`room:${roomId}`, JSON.stringify({
    type: 'NEW_KING',
    king,
    bid: bid.toString(),
    expiryBlock: expiryBlock.toString(),
  }));
  
  console.log(`New king: ${roomId}`);
}