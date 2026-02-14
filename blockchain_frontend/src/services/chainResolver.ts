import { ethers } from "ethers";
import EvidenceRegistry from "@/contracts/EvidenceRegistry.json";
import { CHAINS, ChainKey } from "@/config/chains";

export function getRegistryContract(
  provider: ethers.providers.Provider,
  chain: ChainKey
) {
  const config = CHAINS[chain];

  return new ethers.Contract(
    config.contractAddress,
    EvidenceRegistry.abi,
    provider
  );
}
