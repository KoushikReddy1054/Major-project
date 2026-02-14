import { useEffect, useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { GlassCard } from "@/components/ui/GlassCard";
import { Input } from "@/components/ui/input";
import { useWeb3 } from "@/context/Web3Context";
import { fetchEvidenceRegistry } from "@/services/registryService";
import { AuditModal } from "@/components/AuditModal";

type Domain = "POLICE" | "LAB" | "COURT";

interface RegistryRecord {
  evidenceId: string;
  domain: Domain;
  evidenceHash: string;
  uploader: string;
  timestamp: number;
}

function formatTimestamp(ts: number) {
  return new Date(ts * 1000).toLocaleString("en-IN", {
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

export default function Registry({
  walletAddress,
  onDisconnect,
}: {
  walletAddress: string;
  onDisconnect: () => void;
}) {
  const { provider } = useWeb3();

  const [registry, setRegistry] = useState<Record<string, RegistryRecord[]>>({});
  const [search, setSearch] = useState("");

  const [auditOpen, setAuditOpen] = useState(false);
  const [selectedAudit, setSelectedAudit] = useState<any | null>(null);

  useEffect(() => {
    if (!provider) return;

    const loadRegistry = async () => {
      const data = await fetchEvidenceRegistry(provider);
      setRegistry(data);
    };

    loadRegistry();
  }, [provider]);

  // 🔍 Filter evidence IDs based on search
  const filteredEntries = Object.entries(registry).filter(
    ([evidenceId]) =>
      evidenceId.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AppLayout walletAddress={walletAddress} onDisconnect={onDisconnect}>
      <h1 className="text-3xl font-bold mb-6">
        Evidence <span className="neon-text">Registry</span>
      </h1>

      {/* 🔍 Search */}
      <div className="mb-6">
        <Input
          placeholder="Search Evidence ID..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {filteredEntries.length === 0 && (
        <GlassCard className="p-6 text-center">
          No evidence found.
        </GlassCard>
      )}

      {filteredEntries.map(([evidenceId, records]) => (
        <GlassCard
          key={evidenceId}
          className="
            mb-8
            p-5
            border-l-4
            border-cyan-400
            shadow-lg
            shadow-cyan-500/10
            rounded-xl
          "
        >
          <div className="font-bold text-lg mb-4 text-cyan-300">
            Evidence ID: {evidenceId}
          </div>

          {(["POLICE", "LAB", "COURT"] as Domain[]).map((domain) => {
            const record = records.find((r) => r.domain === domain);

            return (
              <div
                key={domain}
                className="
                  border
                  rounded-lg
                  p-3
                  text-sm
                  mb-3
                  cursor-pointer
                  hover:bg-muted
                  transition
                "
                onClick={() => {
                  if (!record) return;

                  setSelectedAudit({
                    evidenceId,
                    domain,
                    evidenceHash: record.evidenceHash,
                    uploader: record.uploader,
                    timestampFormatted: formatTimestamp(record.timestamp),
                    status: "PRESENT",
                  });

                  setAuditOpen(true);
                }}
              >
                <div className="font-semibold">{domain}</div>

                {record ? (
                  <>
                    <div>
                      Hash: {record.evidenceHash.slice(0, 18)}…
                    </div>
                    <div>
                      Uploaded: {formatTimestamp(record.timestamp)}
                    </div>
                    <div className="text-green-500">
                      Status: PRESENT
                    </div>
                  </>
                ) : (
                  <div className="text-yellow-500">
                    Status: NOT UPLOADED
                  </div>
                )}
              </div>
            );
          })}
        </GlassCard>
      ))}

      {/* 🔎 Audit Modal */}
      <AuditModal
        open={auditOpen}
        onClose={() => setAuditOpen(false)}
        record={selectedAudit}
      />
    </AppLayout>
  );
}
