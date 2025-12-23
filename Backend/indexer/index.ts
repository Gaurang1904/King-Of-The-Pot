import dotenv from "dotenv";
dotenv.config();

import { createPublicClient, webSocket, parseAbiItem } from "viem";
import { base } from "viem/chains";
import { connectRedis, redis } from "../lib/redis";

// handlers
import { handleRoomCreated } from "./handlers/roomCreated";
import { handleRoomCancelled } from "./handlers/roomCancelled";
import { handleRoomStarted } from "./handlers/roomStarted";
import { handleNewKing } from "./handlers/newKing";
import { handleKingDethroned } from "./handlers/kingDethroned";
import { handleRoomFinalized } from "./handlers/roomFinalized";
import { handleWithdrawalQueued } from "./handlers/withdrawalQueued";
import { handleWithdrawalClaimed } from "./handlers/withdrawalClaimed";

const CONTRACT_ADDRESS = process.env.CONTRACT_ADDRESS as `0x${string}`;
const RPC_WSS = process.env.BASE_RPC_WSS!;
const LAST_BLOCK_KEY = "indexer:lastBlock";

const client = createPublicClient({
  chain: base,
  transport: webSocket(RPC_WSS),
});

/* ---------------- EVENTS ---------------- */

const events = {
  RoomCreated: parseAbiItem(
    "event RoomCreated(uint256 indexed roomId, address indexed creator, uint8 indexed roomType, uint256 creationFee)"
  ),
  RoomCancelled: parseAbiItem(
    "event RoomCancelled(uint256 indexed roomId, address indexed creator, uint256 refund)"
  ),
  RoomStarted: parseAbiItem(
    "event RoomStarted(uint256 indexed roomId, address indexed firstPlayer, uint256 expiryTime)"
  ),
  NewKing: parseAbiItem(
    "event NewKing(uint256 indexed roomId, address indexed king, uint256 bid, uint256 expiryTime)"
  ),
  KingDethroned: parseAbiItem(
    "event KingDethroned(uint256 indexed roomId, address indexed oldKing, address indexed newKing, uint256 refund, uint256 loss)"
  ),
  RoomFinalized: parseAbiItem(
    "event RoomFinalized(uint256 indexed roomId, address indexed winner, uint256 payout, address indexed finalizer, uint256 finalizerReward)"
  ),
  WithdrawalQueued: parseAbiItem(
    "event WithdrawalQueued(uint256 indexed roomId, address indexed user, uint256 amount)"
  ),
  WithdrawalClaimed: parseAbiItem(
    "event WithdrawalClaimed(address indexed user, uint256 amount)"
  ),
};

/* ---------------- ROUTER ---------------- */

async function routeLog(log: any) {
  switch (log.eventName) {
    case "RoomCreated":
      return handleRoomCreated(log);
    case "RoomCancelled":
      return handleRoomCancelled(log);
    case "RoomStarted":
      return handleRoomStarted(log);
    case "NewKing":
      return handleNewKing(log);
    case "KingDethroned":
      return handleKingDethroned(log);
    case "RoomFinalized":
      return handleRoomFinalized(log);
    case "WithdrawalQueued":
      return handleWithdrawalQueued(log);
    case "WithdrawalClaimed":
      return handleWithdrawalClaimed(log);
    default:
      console.warn("Unhandled event:", log.eventName);
  }
}

/* ---------------- INDEXER ---------------- */

async function start() {
  console.log("Starting indexer...");
  console.log(`Contract: ${CONTRACT_ADDRESS}`);

  await connectRedis();

  client.watchEvent({
    address: CONTRACT_ADDRESS,
    events: Object.values(events),
    onLogs: async (logs) => {
      logs.sort((a, b) => a.logIndex - b.logIndex);
      for (const log of logs) {
        try {
          // Fetch block data to get timestamp
          const block = await client.getBlock({ blockNumber: log.blockNumber });

          // Attach block timestamp to log object
          const enrichedLog = {
            ...log,
            blockTimestamp: block.timestamp,
          };

          await routeLog(enrichedLog);
          await redis.set(LAST_BLOCK_KEY, log.blockNumber.toString());
        } catch (error) {
          console.error(
            `Error processing log at block ${log.blockNumber}:`,
            error
          );
          throw error; // Re-throw to stop indexer on critical errors
        }
      }
    },
  });

  console.log("Indexer running (live only)");
}

start().catch((err) => {
  console.error("Indexer failed:", err);
  process.exit(1);
});
