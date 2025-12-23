import { redis } from '../../lib/redis';
import { pool } from '../../lib/db';

/**
 * WithdrawalClaimed(address indexed user, uint256 amount)
 */
export async function handleWithdrawalClaimed(log: any) {
  const { user, amount } = log.args;

  const {
    transactionHash,
    logIndex,
    blockNumber,
    blockTimestamp,
  } = log;

  /* ---------------------------
   * 1️⃣ STORE EVENT IN POSTGRES
   * --------------------------- */
  try {
    await pool.query(
      `
      INSERT INTO withdrawal_claimed_events (
        user_address,
        amount,
        tx_hash,
        log_index,
        block_number,
        block_time
      )
      VALUES ($1,$2,$3,$4,$5,to_timestamp($6))
      ON CONFLICT (tx_hash, log_index) DO NOTHING
      `,
      [
        user.toLowerCase(),
        amount.toString(),
        transactionHash,
        logIndex,
        blockNumber,
        Number(blockTimestamp),
      ]
    );
  } catch (err) {
    console.error('[Indexer] WithdrawalClaimed DB insert failed:', err);
    return;
  }

  /* ---------------------------
   * 2️⃣ UPDATE REDIS WITHDRAWAL STATE (reset to 0)
   * --------------------------- */
  try {
    await redis.set(`withdrawal:${user.toLowerCase()}`, '0');
  } catch (err) {
    console.error('[Indexer] Redis withdrawal reset failed:', err);
  }

  /* ---------------------------
   * 3️⃣ PUBLISH REALTIME UPDATE
   * --------------------------- */
  const payload = {
    type: 'WITHDRAWAL_CLAIMED',
    user: user.toLowerCase(),
    amount: amount.toString(),
    txHash: transactionHash,
  };

  await redis.publish(`user:${user.toLowerCase()}`, JSON.stringify(payload));

  console.log(`[Indexer] Withdrawal claimed by ${user}: ${amount}`);
}