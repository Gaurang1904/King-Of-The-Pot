import { redis } from '../../lib/redis';

export async function handleRoomCancelled(log: any) {
  const { roomId } = log.args;
  
  await redis.del(`room:${roomId}`);
  await redis.sRem('rooms:active', roomId.toString());
  
  console.log(`Room cancelled: ${roomId}`);
}