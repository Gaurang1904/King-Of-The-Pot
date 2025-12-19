import { redis } from '../../lib/redis';

export async function handleNewKing(log: any) {
  const { roomId, king, bid, expiryBlock } = log.args;
  
  const roomData = await redis.get(`room:${roomId}`);
  if (!roomData) {
    console.error(`Room ${roomId} not found in Redis for NewKing event`);
    return;
  }
  
  const room = JSON.parse(roomData);
  
  const oldBid = BigInt(room.currentBid || '0');
  const newBid = BigInt(bid.toString());
  const totalPot = BigInt(room.totalPot || '0');
  
  room.currentKing = king;
  room.currentBid = newBid.toString();
  room.totalPot = (totalPot + newBid - oldBid).toString();
  room.expiryBlock = expiryBlock.toString();
  
  console.log(`Updating room ${roomId} - New King: ${king}, Bid: ${newBid.toString()}`);
  console.log(`Room data before save:`, JSON.stringify(room));
  
  await redis.set(`room:${roomId}`, JSON.stringify(room), { EX: 7200 });
  await redis.sAdd(`room:${roomId}:participants`, king);
  
  await redis.publish(`room:${roomId}`, JSON.stringify({
    type: 'NEW_KING',
    roomId: roomId.toString(),
    king,
    bid: newBid.toString(),
    expiryBlock: expiryBlock.toString(),
    started: true,
  }));
  
  console.log(`New king: ${roomId}`);
}