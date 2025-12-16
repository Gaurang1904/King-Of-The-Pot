import dotenv from 'dotenv';
dotenv.config();
import { createPublicClient, webSocket, parseAbiItem } from 'viem';
import { base } from 'viem/chains';
import { handleRoomCreated } from './handlers/roomCreated';
import { handleRoomCancelled } from './handlers/roomCancelled';
import { handleRoomStarted } from './handlers/roomStarted';
import { handleNewKing } from './handlers/newKing';
import { handleKingDethroned } from './handlers/kingDethroned';
import { handleRoomFinalized } from './handlers/roomFinalized';
import { connectRedis } from '../lib/redis';

const CONTRACT_ADDRESS = process.env.CONTRACT_ADDRESS as `0x${string}`;
const RPC_WSS = process.env.BASE_RPC_WSS!;

const client = createPublicClient({
  chain: base,
  transport: webSocket(RPC_WSS),
});

const events = {
  roomCreated: parseAbiItem(
    'event RoomCreated(uint256 indexed roomId, address indexed creator, uint8 roomType)'
  ),
  roomCancelled: parseAbiItem(
    'event RoomCancelled(uint256 indexed roomId, address indexed creator, uint256 refund)'
  ),
  roomStarted: parseAbiItem(
    'event RoomStarted(uint256 indexed roomId, address indexed firstPlayer, uint256 expiryBlock)'
  ),
  newKing: parseAbiItem(
    'event NewKing(uint256 indexed roomId, address indexed king, uint256 bid, uint256 expiryBlock)'
  ),
  kingDethroned: parseAbiItem(
    'event KingDethroned(uint256 indexed roomId, address indexed oldKing, uint256 refund, uint256 loss)'
  ),
  roomFinalized: parseAbiItem(
    'event RoomFinalized(uint256 indexed roomId, address indexed winner, uint256 payout, address finalizer, uint256 reward)'
  ),
};

async function start() {
  console.log('Starting indexer...');
  console.log(`Contract: ${CONTRACT_ADDRESS}`);

  await connectRedis();

  client.watchEvent({
    address: CONTRACT_ADDRESS,
    event: events.roomCreated,
    onLogs: (logs) => logs.forEach(handleRoomCreated),
  });

  client.watchEvent({
    address: CONTRACT_ADDRESS,
    event: events.roomCancelled,
    onLogs: (logs) => logs.forEach(handleRoomCancelled),
  });

  client.watchEvent({
    address: CONTRACT_ADDRESS,
    event: events.roomStarted,
    onLogs: (logs) => logs.forEach(handleRoomStarted),
  });

  client.watchEvent({
    address: CONTRACT_ADDRESS,
    event: events.newKing,
    onLogs: (logs) => logs.forEach(handleNewKing),
  });

  client.watchEvent({
    address: CONTRACT_ADDRESS,
    event: events.kingDethroned,
    onLogs: (logs) => logs.forEach(handleKingDethroned),
  });

  client.watchEvent({
    address: CONTRACT_ADDRESS,
    event: events.roomFinalized,
    onLogs: (logs) => logs.forEach(handleRoomFinalized),
  });

  console.log('Indexer running');
}

start().catch((error) => {
  console.error('Indexer failed:', error);
  process.exit(1);
});