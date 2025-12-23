import { redis } from '../../lib/redis';

export async function handleRoomCreationFeeUpdated(log: any) {
  const { oldFee, newFee } = log.args;

  const payload = {
    type: 'ROOM_CREATION_FEE_UPDATED',
    oldFee: oldFee.toString(),
    newFee: newFee.toString(),
    txHash: log.transactionHash,
  };

  await redis.publish('config', JSON.stringify(payload));

  console.log(
    `Room creation fee updated: ${oldFee.toString()} -> ${newFee.toString()}`
  );
}
