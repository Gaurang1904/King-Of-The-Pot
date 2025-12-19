import { createConfig, http } from "wagmi";
import { baseSepolia } from "wagmi/chains";
import { injected } from "wagmi/connectors";

export const config = createConfig({
  chains: [baseSepolia],
  connectors: [
    injected(), // Only use injected (MetaMask)
  ],
  transports: {
    [baseSepolia.id]: http(),
  },
});

export const CONTRACT_ADDRESS =
  "0x8edd3b3b2c31EDE2dF76CF81B9F03B9447c2297A" as const;
export const USDC_ADDRESS =
  "0xc5b5D7646762786609d5f4c8136F54d66f87B939" as const;
//0x036CbD53842c5426634e7929541eC2318f3dCF7e
export const BLOCK_TIME = 2;
