import { redis } from '../../lib/redis';
import { pool } from '../../lib/db';

/**
 * RoomCreated(uint256 roomId, address creator, uint8 roomType, uint256 creationFee)
 */
export async function handleRoomCreated(log: any) {
  const { roomId, creator, roomType, creationFee } = log.args;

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
    INSERT INTO room_created_events (
      room_id,
      creator,
      room_type,
      creation_fee,
      tx_hash,
      log_index,
      block_number,
      block_time
    )
    VALUES ($1,$2,$3,$4,$5,$6,$7,to_timestamp($8))
    ON CONFLICT (tx_hash, log_index) DO NOTHING
    `,
    [
      roomIdStr,
      creator.toLowerCase(),
      Number(roomType),
      creationFee.toString(),
      transactionHash,
      logIndex,
      blockNumber,
      Number(blockTimestamp),
    ]
  );

  /* ---------------------------
   * 2️⃣ DERIVE REDIS STATE WITH SEED AMOUNT
   * --------------------------- */
  // Room type configs (match your contract)
  const seedAmounts: { [key: number]: string } = {
    0: '10000000',   // Casual: 10 USDC (6 decimals)
    1: '25000000',   // Degen: 25 USDC
    2: '100000000',  // High Roller: 100 USDC
  };

  const roomSnapshot = {
    roomId: roomIdStr,
    creator: creator.toLowerCase(),
    roomType: Number(roomType),
    state: 'CREATED',
    createdAt: Number(blockTimestamp) * 1000,
    totalPot: seedAmounts[Number(roomType)] || '0', // Initialize with seed amount
    currentBid: '0',
    currentKing: null,
    expiryTime: null,
  };

  await redis
    .multi()
    .set(`room:${roomIdStr}`, JSON.stringify(roomSnapshot))
    .sAdd('rooms:active', roomIdStr)
    .publish(
      `room:${roomIdStr}`,
      JSON.stringify({ type: 'ROOM_CREATED', ...roomSnapshot })
    )
    .exec();

  console.log(`[Indexer] Room ${roomIdStr} created by ${creator} with seed ${seedAmounts[Number(roomType)]}`);
}