import { formatUnits, parseUnits } from 'viem';

const USDC_DECIMALS = 6;

// USDC formatting - handle undefined/null
export function formatUSDC(amount: string | bigint | undefined | null): string {
  if (amount === undefined || amount === null || amount === '') {
    return '0.00';
  }
  try {
    return formatUnits(BigInt(amount), USDC_DECIMALS);
  } catch (error) {
    console.error('Error formatting USDC:', amount, error);
    return '0.00';
  }
}

export function parseUSDC(amount: string): bigint {
  if (!amount || amount === '') return BigInt(0);
  try {
    return parseUnits(amount, USDC_DECIMALS);
  } catch (error) {
    console.error('Error parsing USDC:', amount, error);
    return BigInt(0);
  }
}

// Address formatting - handle undefined/null
export function formatAddress(address: string | undefined | null): string {
  if (!address) return 'Unknown';
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

// Time formatting
export function formatTimeRemaining(seconds: number): string {
  if (seconds <= 0) return 'Expired';
  
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  
  if (minutes > 0) {
    return `${minutes}m ${remainingSeconds}s`;
  }
  return `${remainingSeconds}s`;
}

export function formatTimestamp(timestamp: number | string | undefined | null): string {
  if (!timestamp) return 'Unknown';
  const date = new Date(typeof timestamp === 'string' ? parseInt(timestamp) : timestamp);
  return date.toLocaleString();
}

export function getTimeRemaining(expiryTime: number | undefined | null): number {
  if (!expiryTime) return 0;
  const now = Math.floor(Date.now() / 1000); // Current time in seconds
  const expiry = Math.floor(expiryTime / 1000); // Convert ms to seconds if needed
  return Math.max(0, expiry - now);
}

// Room state helpers
export enum RoomState {
  CREATED = 0,
  ACTIVE = 1,
  CANCELLED = 2,
  FINALIZED = 3
}

export function getRoomStateName(state: number | string): string {
  if (typeof state === 'string') {
    return state.charAt(0).toUpperCase() + state.slice(1).toLowerCase();
  }
  switch (state) {
    case RoomState.CREATED:
      return 'Created';
    case RoomState.ACTIVE:
      return 'Active';
    case RoomState.CANCELLED:
      return 'Cancelled';
    case RoomState.FINALIZED:
      return 'Finalized';
    default:
      return 'Unknown';
  }
}

// Room type helpers
export enum RoomType {
  CASUAL = 0,
  DEGEN = 1,
  HIGH_ROLLER = 2
}

export function getRoomTypeName(type: number): string {
  switch (type) {
    case RoomType.CASUAL:
      return 'Casual';
    case RoomType.DEGEN:
      return 'Degen';
    case RoomType.HIGH_ROLLER:
      return 'High Roller';
    default:
      return 'Unknown';
  }
}

export function getRoomTypeConfig(type: number): {
  name: string;
  seed: string;
  maxBid: string;
  color: string;
  bgColor: string;
  borderColor: string;
  textColor: string;
} {
  switch (type) {
    case RoomType.CASUAL:
      return {
        name: 'Casual',
        seed: '10',
        maxBid: '1,000',
        color: 'bg-blue-500',
        bgColor: 'bg-blue-500',
        borderColor: 'border-blue-500',
        textColor: 'text-blue-500'
      };
    case RoomType.DEGEN:
      return {
        name: 'Degen',
        seed: '25',
        maxBid: '5,000',
        color: 'bg-purple-500',
        bgColor: 'bg-purple-500',
        borderColor: 'border-purple-500',
        textColor: 'text-purple-500'
      };
    case RoomType.HIGH_ROLLER:
      return {
        name: 'High Roller',
        seed: '100',
        maxBid: '50,000',
        color: 'bg-red-500',
        bgColor: 'bg-red-500',
        borderColor: 'border-red-500',
        textColor: 'text-red-500'
      };
    default:
      return {
        name: 'Unknown',
        seed: '0',
        maxBid: '0',
        color: 'bg-gray-500',
        bgColor: 'bg-gray-500',
        borderColor: 'border-gray-500',
        textColor: 'text-gray-500'
      };
  }
}

// Calculate percentage increase for bids
export function calculateNextMinBid(currentBid: bigint, stepBps: number): bigint {
  const BPS_DENOMINATOR = 10000n;
  return (currentBid * BigInt(stepBps)) / BPS_DENOMINATOR;
}

// Format large numbers with commas - handle undefined/null
export function formatNumber(num: string | number | undefined | null): string {
  if (num === undefined || num === null || num === '') return '0';
  return Number(num).toLocaleString();
}

// Calculate refund amount
export function calculateRefund(bid: bigint, refundBps: number): bigint {
  const BPS_DENOMINATOR = 10000n;
  return (bid * BigInt(refundBps)) / BPS_DENOMINATOR;
}

// Check if address is valid - handle undefined/null
export function isValidAddress(address: string | undefined | null): boolean {
  if (!address) return false;
  return /^0x[a-fA-F0-9]{40}$/.test(address);
}

// Truncate text - handle undefined/null
export function truncateText(text: string | undefined | null, maxLength: number): string {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength)}...`;
}

// Safe BigInt conversion
export function safeBigInt(value: string | number | bigint | undefined | null): bigint {
  if (value === undefined || value === null || value === '') return BigInt(0);
  try {
    return BigInt(value);
  } catch (error) {
    console.error('Error converting to BigInt:', value, error);
    return BigInt(0);
  }
}