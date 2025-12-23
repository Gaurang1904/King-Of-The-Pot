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

// Room state enum (matches contract)
export enum RoomState {
  CREATED = 0,
  ACTIVE = 1,
  CANCELLED = 2,
  FINALIZED = 3,
}

// Backend API Room structure
export interface Room {
  roomId: string;
  creator: string;
  roomType: number;
  state: string; // "CREATED" | "ACTIVE" | "CANCELLED" | "FINALIZED"
  createdAt: string; // ISO timestamp
  currentKing?: string | null;
  currentBid?: string;
  totalPot?: string;
  expiryTime?: number; // Unix timestamp in milliseconds
  startTime?: number; // Unix timestamp in milliseconds
  winner?: string; // For finalized rooms
  payout?: string; // For finalized rooms
  finalizer?: string; // For finalized rooms
  finalizerReward?: string; // For finalized rooms
  finalizedAt?: string; // ISO timestamp for finalized rooms
  refund?: string; // For cancelled rooms
  cancelledAt?: string; // ISO timestamp for cancelled rooms
}

// Contract Room structure
export interface ContractRoom {
  roomType: number;
  creator: string;
  currentKing: string;
  token: string;
  currentBid: bigint;
  expiryTime: bigint; // Unix timestamp in seconds
  totalPot: bigint;
  createdTimestamp: bigint; // Unix timestamp in seconds
  startTime: bigint; // Unix timestamp in seconds
  state: number; // RoomState enum
}

// Room config from contract
export interface RoomConfig {
  seedAmount: bigint;
  stepBps: bigint;
  refundBps: bigint;
  protocolRakeBps: bigint;
  creatorRakeBps: bigint;
  creatorMaxReward: bigint;
  timerDuration: bigint; // in seconds
  maxBid: bigint;
}

// UI Room structure (transformed for display)
export interface UIRoom {
  id: string;
  roomType: RoomType;
  roomTypeName: string;
  creator: string;
  currentKing: string | null;
  currentBid: string; // USDC amount as string
  totalPot: string; // USDC amount as string
  state: string;
  stateNumber: number;
  expiryTime: number | null; // Unix timestamp in ms
  startTime: number | null; // Unix timestamp in ms
  timeRemaining: number; // seconds
  createdAt: string;
  winner?: string;
  payout?: string;
}

// WebSocket event types
export type WSEventType =
  | 'ROOM_CREATED'
  | 'ROOM_STARTED'
  | 'NEW_KING'
  | 'KING_DETHRONED'
  | 'ROOM_FINALIZED'
  | 'ROOM_CANCELLED'
  | 'WITHDRAWAL_QUEUED'
  | 'WITHDRAWAL_CLAIMED';

export interface WSEvent {
  type: WSEventType;
  roomId?: string;
  [key: string]: any;
}

// User history types
export interface UserWin {
  room_id: string;
  winner: string;
  payout: string;
  finalizer: string;
  finalizer_reward: string;
  block_time: string;
  tx_hash: string;
  log_index: number; // ✅ Added
}

export interface UserLoss {
  room_id: string;
  old_king: string;
  new_king: string;
  refund: string;
  loss: string;
  block_time: string;
  tx_hash: string;
  log_index: number; // ✅ Added
}

export interface UserWithdrawal {
  user_address: string;
  amount: string;
  block_time: string;
  tx_hash: string;
  log_index: number; // ✅ Added
}

export interface UserHistory {
  address: string;
  wins: UserWin[];
  losses: UserLoss[];
  withdrawals: UserWithdrawal[];
  totalWins: number;
  totalLosses: number;
  totalWithdrawals: number;
}

// Room event types
export interface RoomEvent {
  room_id?: string;
  creator?: string;
  room_type?: number;
  first_player?: string;
  king?: string;
  old_king?: string;
  new_king?: string;
  bid_amount?: string;
  refund?: string;
  loss?: string;
  winner?: string;
  payout?: string;
  finalizer?: string;
  finalizer_reward?: string;
  expiry_time?: string;
  creation_fee?: string;
  user_address?: string;
  amount?: string;
  tx_hash: string;
  log_index: number;
  block_number: string;
  block_time: string | null;
}

// Pending withdrawal
export interface PendingWithdrawal {
  address: string;
  pendingWithdrawal: string;
}

// Creator stats (for optional backend endpoint)
export interface CreatorStats {
  address: string;
  totalRoomsCreated: number;
  finalizedRooms: number;
  activeRooms: number;
  totalRakeEarned: string;
  rooms: any[];
}

// Participant stats (for optional backend endpoint)
export interface ParticipantStats {
  address: string;
  wins: number;
  dethronements: number;
  totalWinnings: string;
  winHistory: any[];
  lossHistory: any[];
}