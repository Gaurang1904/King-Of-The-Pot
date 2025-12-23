import { redis } from '../../lib/redis';
import { pool } from '../../lib/db';

/**
 * RoomStarted(uint256 indexed roomId, address indexed firstPlayer, uint256 expiryTime)
 */
export async function handleRoomStarted(log: any) {
  const { roomId, firstPlayer, expiryTime } = log.args;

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
    INSERT INTO room_started_events (
      room_id,
      first_player,
      expiry_time,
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
      firstPlayer.toLowerCase(),
      expiryTime.toString(),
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
    room.state = 'ACTIVE';
    room.currentKing = firstPlayer.toLowerCase();
    room.expiryTime = Number(expiryTime) * 1000;
    room.startTime = Number(blockTimestamp) * 1000;
    // Note: totalPot will be updated by newKing handler which fires right after

    await redis.set(`room:${roomIdStr}`, JSON.stringify(room));
  }

  /* ---------------------------
   * 3️⃣ PUBLISH REALTIME UPDATE
   * --------------------------- */
  const payload = {
    type: 'ROOM_STARTED',
    roomId: roomIdStr,
    firstPlayer: firstPlayer.toLowerCase(),
    expiryTime: expiryTime.toString(),
    txHash: transactionHash,
  };

  await redis.publish(`room:${roomIdStr}`, JSON.stringify(payload));

  console.log(`[Indexer] Room ${roomIdStr} started by ${firstPlayer}`);
}