import { redis } from '../../lib/redis';
import { pool } from '../../lib/db';

/**
 * WithdrawalQueued(uint256 indexed roomId, address indexed user, uint256 amount)
 */
export async function handleWithdrawalQueued(log: any) {
  const { roomId, user, amount } = log.args;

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
      INSERT INTO withdrawal_queued_events (
        room_id,
        user_address,
        amount,
        tx_hash,
        log_index,
        block_number,
        block_time
      )
      VALUES ($1,$2,$3,$4,$5,$6,to_timestamp($7))
      ON CONFLICT (tx_hash, log_index) DO NOTHING
      `,
      [
        roomIdStr,
        user.toLowerCase(),
        amount.toString(),
        transactionHash,
        logIndex,
        blockNumber,
        Number(blockTimestamp),
      ]
    );
  } catch (err) {
    console.error('[Indexer] WithdrawalQueued DB insert failed:', err);
    return;
  }

  /* ---------------------------
   * 2️⃣ UPDATE REDIS WITHDRAWAL STATE
   * --------------------------- */
  try {
    const userAddr = user.toLowerCase();
    const currentWithdrawal = await redis.get(`withdrawal:${userAddr}`);
    const newWithdrawal = BigInt(currentWithdrawal || '0') + BigInt(amount.toString());
    await redis.set(`withdrawal:${userAddr}`, newWithdrawal.toString());
  } catch (err) {
    console.error('[Indexer] Redis withdrawal update failed:', err);
  }

  /* ---------------------------
   * 3️⃣ PUBLISH REALTIME UPDATE
   * --------------------------- */
  const payload = {
    type: 'WITHDRAWAL_QUEUED',
    roomId: roomIdStr,
    user: user.toLowerCase(),
    amount: amount.toString(),
    txHash: transactionHash,
  };

  await redis.publish(`user:${user.toLowerCase()}`, JSON.stringify(payload));

  console.log(`[Indexer] Withdrawal queued for ${user}: ${amount} (room ${roomIdStr})`);
}