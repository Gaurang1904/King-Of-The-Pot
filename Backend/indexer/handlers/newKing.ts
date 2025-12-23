import { redis } from '../../lib/redis';
import { pool } from '../../lib/db';

/**
 * NewKing(uint256 indexed roomId, address indexed king, uint256 bid, uint256 expiryTime)
 */
export async function handleNewKing(log: any) {
  const { roomId, king, bid, expiryTime } = log.args;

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
    INSERT INTO new_king_events (
      room_id,
      king,
      bid_amount,
      expiry_time,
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
      king.toLowerCase(),
      bid.toString(),
      expiryTime.toString(),
      transactionHash,
      logIndex,
      blockNumber,
      Number(blockTimestamp),
    ]
  );

  /* ---------------------------
   * 2️⃣ UPDATE REDIS ROOM STATE WITH TOTAL POT
   * --------------------------- */
  const roomData = await redis.get(`room:${roomIdStr}`);
  if (roomData) {
    const room = JSON.parse(roomData);
    
    // Calculate totalPot
    const currentPot = BigInt(room.totalPot || '0');
    const newBid = BigInt(bid.toString());
    
    // Add the new bid to totalPot
    // Note: When king is dethroned, the refund will be subtracted by kingDethroned handler
    room.totalPot = (currentPot + newBid).toString();
    
    // Update room state
    room.state = 'ACTIVE';
    room.currentKing = king.toLowerCase();
    room.currentBid = bid.toString();
    room.expiryTime = Number(expiryTime) * 1000;

    await redis.set(`room:${roomIdStr}`, JSON.stringify(room));
  }

  /* ---------------------------
   * 3️⃣ PUBLISH REALTIME UPDATE
   * --------------------------- */
  const payload = {
    type: 'NEW_KING',
    roomId: roomIdStr,
    king: king.toLowerCase(),
    bid: bid.toString(),
    expiryTime: expiryTime.toString(),
    txHash: transactionHash,
  };

  await redis.publish(`room:${roomIdStr}`, JSON.stringify(payload));

  console.log(`[Indexer] New king in room ${roomIdStr}: ${king} with bid ${bid}`);
}