import { ethers } from "ethers";
import EvidenceRegistry from "@/contracts/EvidenceRegistry.json";

const CONTRACT_ADDRESS =
  "0x7945178E5F4390B3a0c1A4A8823A393bfc716933";

export interface AIAnchorPayload {
  evidenceId: string;
  verdict: string;
  confidence: number;
  reasons: string[];
}

/**
 * Hash AI verdict and anchor immutably on-chain
 */
export async function anchorAIResultOnChain(
  provider: ethers.providers.Web3Provider,
  payload: AIAnchorPayload
): Promise<string> {
  const signer = provider.getSigner();

  const encoded = ethers.utils.defaultAbiCoder.encode(
    ["string", "string", "uint256", "string[]"],
    [
      payload.evidenceId,
      payload.verdict,
      Math.floor(payload.confidence * 100),
      payload.reasons,
    ]
  );

  const aiHash = ethers.utils.keccak256(encoded);

  const contract = new ethers.Contract(
    CONTRACT_ADDRESS,
    EvidenceRegistry.abi,
    signer
  );

  const tx = await contract.uploadEvidence(
    payload.evidenceId,
    "AI_ENGINE",
    aiHash,
    "AI_ANCHOR"
  );

  await tx.wait();
  return tx.hash;
}
