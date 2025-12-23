import { redis } from '../../lib/redis';
import { pool } from '../../lib/db';

/**
 * RoomFinalized(uint256 indexed roomId, address indexed winner, uint256 payout, address indexed finalizer, uint256 finalizerReward)
 */
export async function handleRoomFinalized(log: any) {
  const { roomId, winner, payout, finalizer, finalizerReward } = log.args;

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
      INSERT INTO room_finalized_events (
        room_id,
        winner,
        payout,
        finalizer,
        finalizer_reward,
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
        winner.toLowerCase(),
        payout.toString(),
        finalizer.toLowerCase(),
        finalizerReward.toString(),
        transactionHash,
        logIndex,
        blockNumber,
        Number(blockTimestamp),
      ]
    );
  } catch (err) {
    console.error('[Indexer] RoomFinalized DB insert failed:', err);
    return;
  }

  /* ---------------------------
   * 2️⃣ UPDATE REDIS ROOM STATE
   * --------------------------- */
  try {
    const roomData = await redis.get(`room:${roomIdStr}`);
    if (roomData) {
      const room = JSON.parse(roomData);
      room.state = 'FINALIZED';
      room.winner = winner.toLowerCase();
      room.payout = payout.toString();
      room.finalizedAt = Number(blockTimestamp) * 1000;

      await redis
        .multi()
        .set(`room:${roomIdStr}`, JSON.stringify(room))
        .sRem('rooms:active', roomIdStr)
        .exec();
    }
  } catch (err) {
    console.error('[Indexer] Redis room state update failed:', err);
  }

  /* ---------------------------
   * 3️⃣ PUBLISH REALTIME UPDATE
   * --------------------------- */
  const payload = {
    type: 'ROOM_FINALIZED',
    roomId: roomIdStr,
    winner: winner.toLowerCase(),
    payout: payout.toString(),
    finalizer: finalizer.toLowerCase(),
    finalizerReward: finalizerReward.toString(),
    txHash: transactionHash,
  };

  await redis.publish(`room:${roomIdStr}`, JSON.stringify(payload));

  console.log(`[Indexer] Room ${roomIdStr} finalized. Winner: ${winner}, Payout: ${payout}`);
}