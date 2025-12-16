import { redis } from '../../lib/redis';

export async function handleRoomStarted(log: any) {
  const { roomId, firstPlayer, expiryBlock } = log.args;
  
  const roomData = await redis.get(`room:${roomId}`);
  if (!roomData) return;
  
  const room = JSON.parse(roomData);
  room.started = true;
  room.currentKing = firstPlayer;
  room.expiryBlock = expiryBlock.toString();
  
  await redis.setex(`room:${roomId}`, 7200, JSON.stringify(room));
  await redis.sadd(`room:${roomId}:participants`, firstPlayer);
  
  await redis.publish(`room:${roomId}`, JSON.stringify({
    type: 'ROOM_STARTED',
    firstPlayer,
    expiryBlock: expiryBlock.toString(),
  }));
  
  console.log(`Room started: ${roomId}`);
}