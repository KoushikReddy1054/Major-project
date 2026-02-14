// blockchain_frontend/src/config/blockchain.ts

import EvidenceRegistryABI from "@/abi/EvidenceRegistry.json";

/**
 * Local Hardhat network configuration
 * (Backend is LOCKED – do not change address unless redeployed)
 */
export const BLOCKCHAIN_CONFIG = {
  networkName: "localhost",
  chainId: 31337,

  contractAddress: "0x5FbDB2315678afecb367f032d93F642f64180aa3",

  abi: EvidenceRegistryABI,
};
