import { redis } from '../../lib/redis';

export async function handleRoomCreated(log: any) {
  const { roomId, creator, roomType } = log.args;
  const seedAmounts = ['10000000', '20000000', '100000000'];
  
  const room = {
    id: roomId.toString(),
    creator,
    roomType: Number(roomType),
    totalPot: seedAmounts[roomType],
    currentBid: '0',
    currentKing: null,
    started: false,
    finalized: false,
    createdBlock: log.blockNumber.toString(),
    expiryBlock: null,
  };

  await redis.setex(`room:${roomId}`, 7200, JSON.stringify(room)); // 2 hour TTL
  await redis.sadd('rooms:active', roomId.toString());
  
  console.log(`Room created: ${roomId}`);
}