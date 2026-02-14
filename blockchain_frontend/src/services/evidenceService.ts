import { ethers } from "ethers";
import EvidenceRegistry from "@/contracts/EvidenceRegistry.json";

const CONTRACT_ADDRESS =
  "0x7945178E5F4390B3a0c1A4A8823A393bfc716933";

export async function uploadEvidenceToBlockchain(
  provider: ethers.providers.Web3Provider,
  evidenceId: string,
  hash: string,
  role: "POLICE" | "LAB" | "COURT"
) {
  const signer = provider.getSigner();

  const contract = new ethers.Contract(
    CONTRACT_ADDRESS,
    EvidenceRegistry.abi,
    signer
  );

  const tx = await contract.uploadEvidence(
    evidenceId,
    role,
    hash,
    "IPFS-NOT-USED"
  );

  await tx.wait();
  return tx.hash;
}
