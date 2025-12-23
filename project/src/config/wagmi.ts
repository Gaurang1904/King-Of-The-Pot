import { createConfig, http } from 'wagmi';
import { baseSepolia } from 'wagmi/chains';
import { injected } from 'wagmi/connectors';

export const config = createConfig({
  chains: [baseSepolia],
  connectors: [
    injected(), // Only use injected (MetaMask)
  ],
  transports: {
    [baseSepolia.id]: http(),
  },
});

export const CONTRACT_ADDRESS = '0x7c755397daCaD3b72A11D2248076b2da7d7A2c46' as const;
export const USDC_ADDRESS = '0xb201D8B6e31Df7C9aA302F34063C9f7303727e01' as const;

export const BLOCK_TIME = 2;