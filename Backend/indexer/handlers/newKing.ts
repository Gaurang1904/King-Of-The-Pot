import { redis } from "../../lib/redis";
import { pool } from "../../lib/db";
import { getRoomFromChain } from "../../lib/contract";

export async function handleNewKing(log: any) {
  const { roomId, king, bid, expiryTime } = log.args;
  const { transactionHash, logIndex, blockNumber, blockTimestamp } = log;
  const roomIdStr = roomId.toString();

  await pool.query(
    `INSERT INTO new_king_events (room_id, king, bid_amount, expiry_time, tx_hash, log_index, block_number, block_time)
     VALUES ($1,$2,$3,$4,$5,$6,$7,to_timestamp($8)) ON CONFLICT (tx_hash, log_index) DO NOTHING`,
    [roomIdStr, king.toLowerCase(), bid.toString(), expiryTime.toString(), transactionHash, logIndex, blockNumber, Number(blockTimestamp)]
  );

  try {
    const onChainRoom = await getRoomFromChain(Number(roomId));

    const roomData = {
      roomId: roomIdStr,
      creator: onChainRoom.creator,
      roomType: Number(onChainRoom.roomType), // Convert to number
      state: "ACTIVE",
      currentKing: king.toLowerCase(),
      currentBid: bid.toString(),
      totalPot: onChainRoom.totalPot,
      expiryTime: Number(expiryTime) * 1000,
      token: onChainRoom.token,
      createdAt: new Date(Number(onChainRoom.createdTimestamp) * 1000).toISOString(),
      startTime: Number(onChainRoom.startTime) * 1000,
    };

    await redis.set(`room:${roomIdStr}`, JSON.stringify(roomData));
    await redis.publish(`room:${roomIdStr}`, JSON.stringify({
      type: "NEW_KING",
      roomId: roomIdStr,
      king: king.toLowerCase(),
      bid: bid.toString(),
      totalPot: onChainRoom.totalPot,
      expiryTime: expiryTime.toString(),
      txHash: transactionHash,
    }));

    console.log(`[Indexer] New king in room ${roomIdStr}, totalPot: ${onChainRoom.totalPot}`);
  } catch (err) {
    console.error(`[Indexer] Failed to fetch room ${roomIdStr}:`, err);
  }
}