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

export const CONTRACT_ADDRESS = '0x1f494C18321bea2CB6AB664774BCdB209BB7fCF7' as const;
export const USDC_ADDRESS = '0x5CA48E4fBDc97f84be933c64cc94604c5531d58c' as const;

export const BLOCK_TIME = 2;
