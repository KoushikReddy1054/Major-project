import { ethers } from "ethers";
import EvidenceRegistry from "@/contracts/EvidenceRegistry.json";

const CONTRACT_ADDRESS =
  "0x7945178E5F4390B3a0c1A4A8823A393bfc716933";

export type Domain = "POLICE" | "LAB" | "COURT";

export interface RegistryRecord {
  evidenceId: string;
  domain: Domain;
  evidenceHash: string;
  uploader: string;
  timestamp: number;
}

export interface RegistryMap {
  [evidenceId: string]: RegistryRecord[];
}

/**
 * Fetch ALL evidence uploads from blockchain (event-based)
 * Grouped by Evidence ID
 */
export async function fetchEvidenceRegistry(
  provider: ethers.providers.Provider
): Promise<RegistryMap> {
  const contract = new ethers.Contract(
    CONTRACT_ADDRESS,
    EvidenceRegistry.abi,
    provider
  );

  // Fetch ALL EvidenceUploaded events
  const events = await contract.queryFilter("EvidenceUploaded");

  const registry: RegistryMap = {};

  for (const event of events) {
    const { evidenceId, domain, evidenceHash, uploader, timestamp } =
      event.args as any;

    if (!registry[evidenceId]) {
      registry[evidenceId] = [];
    }

    registry[evidenceId].push({
      evidenceId,
      domain,
      evidenceHash,
      uploader,
      timestamp: Number(timestamp),
    });
  }

  return registry;
}
