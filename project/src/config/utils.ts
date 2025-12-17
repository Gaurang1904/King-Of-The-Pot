import { formatUnits, parseUnits } from 'viem';

const USDC_DECIMALS = 6;

export function formatUSDC(amount: string | bigint): string {
  return formatUnits(BigInt(amount), USDC_DECIMALS);
}

export function parseUSDC(amount: string): bigint {
  return parseUnits(amount, USDC_DECIMALS);
}

export function formatAddress(address: string): string {
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export function blocksToSeconds(blocks: number): number {
  return blocks * 2; // 2 second block time on Base
}

export function secondsToBlocks(seconds: number): number {
  return Math.ceil(seconds / 2);
}