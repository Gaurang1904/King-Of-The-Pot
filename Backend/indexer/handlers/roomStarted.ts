import { redis } from '../../lib/redis';

export async function handleRoomStarted(log: any) {
  const { roomId, firstPlayer, expiryBlock } = log.args;
  
  // Wait 100ms to let NewKing event process first
  await new Promise(resolve => setTimeout(resolve, 100));
  
  const roomData = await redis.get(`room:${roomId}`);
  if (!roomData) {
    console.error(`Room ${roomId} not found in Redis`);
    return;
  }
  
  const room = JSON.parse(roomData);
  room.started = true;
  // Don't overwrite currentKing - NewKing already set it
  room.expiryBlock = expiryBlock.toString();
  
  console.log(`Updating room ${roomId}:`, JSON.stringify(room));
  
  await redis.set(`room:${roomId}`, JSON.stringify(room), { EX: 7200 });
  await redis.sAdd(`room:${roomId}:participants`, firstPlayer);
  
  await redis.publish(`room:${roomId}`, JSON.stringify({
    type: 'ROOM_STARTED',
    roomId: roomId.toString(),
    firstPlayer,
    expiryBlock: expiryBlock.toString(),
  }));
  
  console.log(`Room started: ${roomId}`);
}