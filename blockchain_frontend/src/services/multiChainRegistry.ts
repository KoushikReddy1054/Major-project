import { ethers } from "ethers";
import { CHAINS, ChainKey } from "@/config/chains";
import { getRegistryContract } from "./chainResolver";

export interface MultiChainRecord {
  chain: ChainKey;
  evidenceId: string;
  domain: string;
  evidenceHash: string;
  uploader: string;
  timestamp: number;
}

export async function fetchMultiChainRegistry(
  providerMap: Record<ChainKey, ethers.providers.Provider>
): Promise<MultiChainRecord[]> {
  const results: MultiChainRecord[] = [];

  for (const chainKey of Object.keys(CHAINS) as ChainKey[]) {
    const provider = providerMap[chainKey];
    if (!provider) continue;

    const contract = getRegistryContract(provider, chainKey);
    const events = await contract.queryFilter("EvidenceUploaded");

    for (const e of events) {
      const { evidenceId, domain, evidenceHash, uploader, timestamp } =
        e.args as any;

      results.push({
        chain: chainKey,
        evidenceId,
        domain,
        evidenceHash,
        uploader,
        timestamp: Number(timestamp),
      });
    }
  }

  return results;
}
