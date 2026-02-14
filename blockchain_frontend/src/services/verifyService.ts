import { ethers } from "ethers";
import EvidenceRegistry from "@/contracts/EvidenceRegistry.json";

const CONTRACT_ADDRESS =
  "0x7945178E5F4390B3a0c1A4A8823A393bfc716933";

export async function fetchEvidenceLogs(
  provider: ethers.providers.Provider,
  evidenceId: string
) {
  console.log("Creating contract instance");

  const contract = new ethers.Contract(
    CONTRACT_ADDRESS,
    EvidenceRegistry.abi,
    provider
  );

  console.log("Querying events...");

  const events = await contract.queryFilter("EvidenceUploaded");

  console.log("Total events fetched:", events.length);

  const filtered = events
    .map((e: any) => ({
      evidenceId: e.args.evidenceId,
      domain: e.args.domain,
      hash: e.args.evidenceHash,
      uploader: e.args.uploader,
      timestamp: Number(e.args.timestamp),
    }))
    .filter((e: any) => e.evidenceId === evidenceId);

  console.log("Filtered events:", filtered);

  return filtered;
}
