export type RoomType = 'casual' | 'degen' | 'high_roller';

// Map frontend types to contract uint8
export const ROOM_TYPE_TO_ID: Record<RoomType, number> = {
  casual: 0,
  degen: 1,
  high_roller: 2,
};

export const ID_TO_ROOM_TYPE: Record<number, RoomType> = {
  0: 'casual',
  1: 'degen',
  2: 'high_roller',
};

// Backend API Room structure
export interface Room {
  id: string;
  creator: string;
  roomType: number;
  currentKing: string | null;
  currentBid: string;
  totalPot: string;
  started: boolean;
  finalized: boolean;
  createdBlock: string;
  expiryBlock: string | null;
}

// Contract Room structure
export interface ContractRoom {
  id: bigint;
  roomType: number;
  token: string;
  creator: string;
  currentKing: string;
  currentBid: bigint;
  expiryBlock: bigint;
  totalPot: bigint;
  finalized: boolean;
  started: boolean;
  createdBlock: bigint;
}

// UI Room structure (transformed for display)
export interface UIRoom {
  id: string;
  roomType: RoomType;
  creator: string;
  currentKing: string | null;
  currentBid: string; // USDC amount as string
  totalPot: string; // USDC amount as string
  started: boolean;
  finalized: boolean;
  expiryBlock: string | null;
  timeRemaining: number; // seconds
}

// WebSocket event types
export type WSEventType = 
  | 'ROOM_CREATED'
  | 'ROOM_STARTED' 
  | 'NEW_KING'
  | 'KING_DETHRONED'
  | 'FINALIZED';

export interface WSEvent {
  type: WSEventType;
  [key: string]: any;
}

// Room config from contract
export interface RoomConfig {
  seedAmount: string;
  stepBps: number;
  refundBps: number;
  rakeBps: number;
  timerBlocks: number;
}