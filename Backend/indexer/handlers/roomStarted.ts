import { redis } from '../../lib/redis';

export async function handleRoomStarted(log: any) {
  const { roomId, firstPlayer, expiryBlock } = log.args;
  
  const roomData = await redis.get(`room:${roomId}`);
  if (!roomData) return;
  
  const room = JSON.parse(roomData);
  room.started = true;
  room.currentKing = firstPlayer;
  room.expiryBlock = expiryBlock.toString();
  
  await redis.set(`room:${roomId}`, JSON.stringify(room), { EX: 7200 });
  await redis.sAdd(`room:${roomId}:participants`, firstPlayer);
  
  await redis.publish(`room:${roomId}`, JSON.stringify({
    type: 'ROOM_STARTED',
    firstPlayer,
    expiryBlock: expiryBlock.toString(),
  }));
  
  console.log(`Room started: ${roomId}`);
}