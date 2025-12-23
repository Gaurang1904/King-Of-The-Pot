import { redis } from '../../lib/redis';
import { pool } from '../../lib/db';

/**
 * RoomCancelled(uint256 indexed roomId, address indexed creator, uint256 refund)
 */
export async function handleRoomCancelled(log: any) {
  const { roomId, creator, refund } = log.args;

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
  await pool.query(
    `
    INSERT INTO room_cancelled_events (
      room_id,
      creator,
      refund,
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
      creator.toLowerCase(),
      refund.toString(),
      transactionHash,
      logIndex,
      blockNumber,
      Number(blockTimestamp),
    ]
  );

  /* ---------------------------
   * 2️⃣ UPDATE REDIS ROOM STATE
   * --------------------------- */
  const roomData = await redis.get(`room:${roomIdStr}`);
  if (roomData) {
    const room = JSON.parse(roomData);
    room.state = 'CANCELLED';

    await redis
      .multi()
      .set(`room:${roomIdStr}`, JSON.stringify(room))
      .sRem('rooms:active', roomIdStr)
      .exec();
  }

  /* ---------------------------
   * 3️⃣ PUBLISH REALTIME UPDATE
   * --------------------------- */
  await redis.publish(
    `room:${roomIdStr}`,
    JSON.stringify({
      type: 'ROOM_CANCELLED',
      roomId: roomIdStr,
      creator: creator.toLowerCase(),
      refund: refund.toString(),
      txHash: transactionHash,
    })
  );

  console.log(`[Indexer] Room ${roomIdStr} cancelled by ${creator}`);
}