import { redis } from '../../lib/redis';
import { pool } from '../../lib/db';

/**
 * KingDethroned(uint256 indexed roomId, address indexed oldKing, address indexed newKing, uint256 refund, uint256 loss)
 */
export async function handleKingDethroned(log: any) {
  const { roomId, oldKing, newKing, refund, loss } = log.args;

  const {
    transactionHash,
    logIndex,
    blockNumber,
    blockTimestamp,
  } = log;

  const roomIdStr = roomId.toString();

  /* ---------------------------
   * 1️⃣ STORE EVENT IN POSTGRES
   * --------------------------- */
  try {
    await pool.query(
      `
      INSERT INTO king_dethroned_events (
        room_id,
        old_king,
        new_king,
        refund,
        loss,
        tx_hash,
        log_index,
        block_number,
        block_time
      )
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,to_timestamp($9))
      ON CONFLICT (tx_hash, log_index) DO NOTHING
      `,
      [
        roomIdStr,
        oldKing.toLowerCase(),
        newKing.toLowerCase(),
        refund.toString(),
        loss.toString(),
        transactionHash,
        logIndex,
        blockNumber,
        Number(blockTimestamp),
      ]
    );
  } catch (err) {
    console.error('[Indexer] KingDethroned DB insert failed:', err);
    return;
  }

  /* ---------------------------
   * 2️⃣ UPDATE REDIS ROOM STATE ONLY
   * --------------------------- */
  try {
    // Update room totalPot (subtract refund)
    const roomData = await redis.get(`room:${roomIdStr}`);
    if (roomData) {
      const room = JSON.parse(roomData);
      
      const currentPot = BigInt(room.totalPot || '0');
      const refundAmount = BigInt(refund.toString());
      
      // Subtract refund from totalPot
      room.totalPot = (currentPot - refundAmount).toString();

      await redis.set(`room:${roomIdStr}`, JSON.stringify(room));
    }

    // ❌ REMOVED: Withdrawal update - handled by WithdrawalQueued event
    // The contract emits WithdrawalQueued separately, so updating here causes double-counting

  } catch (err) {
    console.error('[Indexer] Redis update failed:', err);
  }

  /* ---------------------------
   * 3️⃣ PUBLISH REALTIME UPDATE
   * --------------------------- */
  await redis.publish(
    `room:${roomIdStr}`,
    JSON.stringify({
      type: 'KING_DETHRONED',
      roomId: roomIdStr,
      oldKing: oldKing.toLowerCase(),
      newKing: newKing.toLowerCase(),
      refund: refund.toString(),
      loss: loss.toString(),
      txHash: transactionHash,
    })
  );

  console.log(`[Indexer] King dethroned in room ${roomIdStr}: ${oldKing} -> ${newKing}, refund: ${refund}`);
}