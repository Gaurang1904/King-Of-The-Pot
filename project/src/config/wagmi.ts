import { createConfig, http } from "wagmi";
import { baseSepolia } from "wagmi/chains";
import { injected } from "wagmi/connectors";

export const config = createConfig({
  chains: [baseSepolia],
  connectors: [
    injected(), 
  ],
  transports: {
    [baseSepolia.id]: http(),
  },
});

export const CONTRACT_ADDRESS = '0x65953B9F387A26E942847C8e6399Df2F839f2312' as const;
export const USDC_ADDRESS = '0xccE515D980342D4fC62f8601721E495ba637C395' as const;

export const BLOCK_TIME = 2;
