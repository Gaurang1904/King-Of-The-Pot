import { redis } from '../../lib/redis';
import { pool } from '../../lib/db';

export async function handleKingDethroned(log: any) {
  const { roomId, oldKing, newKing, refund, loss } = log.args;
  const { transactionHash, logIndex, blockNumber, blockTimestamp } = log;
  const roomIdStr = roomId.toString();

  await pool.query(
    `INSERT INTO king_dethroned_events (room_id, old_king, new_king, refund, loss, tx_hash, log_index, block_number, block_time)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,to_timestamp($9)) ON CONFLICT (tx_hash, log_index) DO NOTHING`,
    [roomIdStr, oldKing.toLowerCase(), newKing.toLowerCase(), refund.toString(), loss.toString(), transactionHash, logIndex, blockNumber, Number(blockTimestamp)]
  );

  await redis.publish(`room:${roomIdStr}`, JSON.stringify({
    type: 'KING_DETHRONED',
    roomId: roomIdStr,
    oldKing: oldKing.toLowerCase(),
    newKing: newKing.toLowerCase(),
    refund: refund.toString(),
    loss: loss.toString(),
    txHash: transactionHash,
  }));

  console.log(`[Indexer] King dethroned in room ${roomIdStr}`);
}