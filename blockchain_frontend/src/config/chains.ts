export type ChainKey = "SEPOLIA" | "POLYGON_AMOY";

export interface ChainConfig {
  key: ChainKey;
  chainId: number;
  name: string;
  rpcUrl: string;
  explorer: string;
  contractAddress: string;
}

export const CHAINS: Record<ChainKey, ChainConfig> = {
  SEPOLIA: {
    key: "SEPOLIA",
    chainId: 11155111,
    name: "Ethereum Sepolia",
    rpcUrl: import.meta.env.VITE_SEPOLIA_RPC!,
    explorer: "https://sepolia.etherscan.io",
    contractAddress: "0x7945178E5F4390B3a0c1A4A8823A393bfc716933",
  },

  POLYGON_AMOY: {
    key: "POLYGON_AMOY",
    chainId: 80002,
    name: "Polygon Amoy Testnet",
    rpcUrl: import.meta.env.VITE_POLYGON_RPC!,
    explorer: "https://amoy.polygonscan.com",
    contractAddress: "0x0000000000000000000000000000000000000000",
  },
};
