import { ethers } from "ethers";
import EvidenceRegistry from "@/contracts/EvidenceRegistry.json";

const CONTRACT_ADDRESS =
  "0x7945178E5F4390B3a0c1A4A8823A393bfc716933";

export interface DashboardStats {
  total: number;
  verified: number;
  tampered: number;
  pending: number;
}

export interface RecentActivity {
  evidenceId: string;
  domain: string;
  hash: string;
  timestamp: number;
}

export async function fetchDashboardData(
  provider: ethers.providers.Provider
): Promise<{
  stats: DashboardStats;
  recent: RecentActivity[];
}> {
  const contract = new ethers.Contract(
    CONTRACT_ADDRESS,
    EvidenceRegistry.abi,
    provider
  );

  const events = await contract.queryFilter("EvidenceUploaded");

  // Group by Evidence ID
  const grouped: Record<string, any[]> = {};

  for (const e of events) {
    const { evidenceId, domain, evidenceHash, timestamp } = e.args as any;

    if (!grouped[evidenceId]) grouped[evidenceId] = [];

    grouped[evidenceId].push({
      domain,
      hash: evidenceHash,
      timestamp: Number(timestamp),
    });
  }

  let verified = 0;
  let tampered = 0;
  let pending = 0;

  Object.values(grouped).forEach((records) => {
    const domains = records.map((r) => r.domain);
    const hashes = records.map((r) => r.hash);
    const uniqueHashes = new Set(hashes);

    if (domains.length < 3) {
      pending++;
    } else if (uniqueHashes.size === 1) {
      verified++;
    } else {
      tampered++;
    }
  });

  // Recent activity (latest 5 uploads)
  const recent = events
    .slice(-5)
    .reverse()
    .map((e: any) => ({
      evidenceId: e.args.evidenceId,
      domain: e.args.domain,
      hash: e.args.evidenceHash,
      timestamp: Number(e.args.timestamp),
    }));

  return {
    stats: {
      total: Object.keys(grouped).length,
      verified,
      tampered,
      pending,
    },
    recent,
  };
}
