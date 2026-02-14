import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useWeb3 } from "@/context/Web3Context";
import { fetchEvidenceLogs } from "@/services/verifyService";
import { crossDomainVerify } from "@/utils/crossDomainVerify";
import {
  analyzeCrossDomainTemporalFlow,
  TemporalResult,
} from "@/ai/crossDomainTemporalAI";
import { generateAlerts } from "@/ai/alertEngine";
import { AuditModal } from "@/components/AuditModal";
import { Brain, X } from "lucide-react";

type Domain = "POLICE" | "LAB" | "COURT";
type Status = "MATCH" | "MISMATCH" | "MISSING" | "NOT VERIFIED";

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

const statusColor: Record<Status, string> = {
  MATCH: "border-green-500 text-green-500",
  MISMATCH: "border-red-500 text-red-500",
  MISSING: "border-yellow-500 text-yellow-500",
  "NOT VERIFIED": "border-muted text-muted-foreground",
};

export default function Verify({
  walletAddress,
  onDisconnect,
}: {
  walletAddress: string;
  onDisconnect: () => void;
}) {
  const { provider } = useWeb3();

  const [evidenceId, setEvidenceId] = useState("");
  const [records, setRecords] = useState<any[]>([]);
  const [verification, setVerification] = useState<any[]>([]);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [aiResult, setAiResult] = useState<TemporalResult | null>(null);
  const [showAI, setShowAI] = useState(false);
  const [error, setError] = useState("");
  const [hasVerified, setHasVerified] = useState(false);

  const [auditOpen, setAuditOpen] = useState(false);
  const [selectedAudit, setSelectedAudit] = useState<any | null>(null);

  const handleVerify = async () => {
    if (!provider || !evidenceId) return;

    try {
      setError("");
      setHasVerified(false);
      setShowAI(false);

      const logs = await fetchEvidenceLogs(provider, evidenceId);

      const normalized = logs.map((l: any) => ({
        domain: l.domain as Domain,
        evidenceHash: l.hash,
        uploader: l.uploader,
        timestamp: l.timestamp,
      }));

      setRecords(normalized);

      const verifyResult = crossDomainVerify(normalized);
      setVerification(verifyResult);

      const missingDomains = (["POLICE", "LAB", "COURT"] as Domain[]).filter(
        (d) => !normalized.some((r) => r.domain === d)
      );

      const temporal = analyzeCrossDomainTemporalFlow(
        normalized.map((r) => ({
          domain: r.domain,
          timestamp: r.timestamp * 1000,
        })),
        {
          hasHashMismatch: verifyResult.some(
            (v) => v.status === "MISMATCH"
          ),
          missingDomains,
        }
      );

      setAiResult(temporal);

      setAlerts(
        generateAlerts({
          hashMismatch: verifyResult.some((v) => v.status === "MISMATCH"),
          missingDomains,
          temporalVerdict: temporal.verdict,
          aiVerdict: temporal.verdict,
        })
      );

      setHasVerified(true);
    } catch (err) {
      console.error(err);
      setError("Verification failed. Check console.");
    }
  };

  const getRecord = (domain: Domain) =>
    records.find((r) => r.domain === domain);

  const getStatus = (domain: Domain): Status => {
    if (!hasVerified) return "NOT VERIFIED";
    return verification.find((v) => v.domain === domain)?.status ?? "MISSING";
  };

  return (
    <AppLayout walletAddress={walletAddress} onDisconnect={onDisconnect}>
      <GlassCard className="p-6 space-y-4">
        <Input
          placeholder="ENTER EVIDENCE ID"
          value={evidenceId}
          onChange={(e) => setEvidenceId(e.target.value)}
        />

        <Button onClick={handleVerify} className="w-full">
          VERIFY EVIDENCE
        </Button>

        {error && <div className="text-red-500">{error}</div>}
      </GlassCard>

      {evidenceId && (
        <GlassCard className="mt-6 border-2 border-primary/40 p-6 space-y-4">
          <div className="text-lg font-semibold">
            EVIDENCE ID:{" "}
            <span className="text-primary">{evidenceId}</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {(["POLICE", "LAB", "COURT"] as Domain[]).map((domain) => {
              const record = getRecord(domain);
              const status = getStatus(domain);

              return (
                <div
                  key={domain}
                  className={`border rounded-lg p-4 text-sm space-y-2 transition hover:bg-muted ${
                    statusColor[status]
                  } ${
                    status !== "NOT VERIFIED" && record
                      ? "cursor-pointer"
                      : "cursor-not-allowed opacity-70"
                  }`}
                  onClick={() => {
                    if (!record || status === "NOT VERIFIED") return;

                    setSelectedAudit({
                      evidenceId,
                      domain,
                      evidenceHash: record.evidenceHash,
                      uploader: record.uploader,
                      timestamp: record.timestamp,
                      status,
                    });
                    setAuditOpen(true);
                  }}
                >
                  <div className="font-bold">{domain}</div>
                  <div>STATUS: {status}</div>

                  {record && (
                    <>
                      <div>HASH: {record.evidenceHash.slice(0, 16)}…</div>
                      <div>
                        UPLOADED: {formatTimestamp(record.timestamp)}
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </GlassCard>
      )}

      <AuditModal
        open={auditOpen}
        onClose={() => setAuditOpen(false)}
        record={
          selectedAudit
            ? {
                ...selectedAudit,
                timestampFormatted: formatTimestamp(
                  selectedAudit.timestamp
                ),
              }
            : null
        }
      />

      {/* 🧠 FLOATING AI BUTTON */}
      {evidenceId && aiResult && (
        <>
          <button
            onClick={() => setShowAI(true)}
            className="fixed bottom-6 right-6 z-40 w-14 h-14 rounded-full bg-primary text-white flex items-center justify-center shadow-lg hover:scale-105 transition"
            title="AI PREDICTION"
          >
            <Brain className="w-6 h-6" />
          </button>

          {showAI && (
            <div className="fixed bottom-24 right-6 z-50 w-[420px]">
              <GlassCard className="p-5 space-y-4 border-2 border-primary shadow-xl">
                <div className="flex justify-between items-center">
                  <div className="text-lg font-semibold">
                    AI INTEGRITY PREDICTION
                  </div>
                  <button onClick={() => setShowAI(false)}>
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex justify-between">
                  <span>VERDICT</span>
                  <span className="font-bold">
                    {aiResult.verdict}
                  </span>
                </div>

                <div>
                  <div className="text-sm mb-1">CONFIDENCE</div>
                  <div className="w-full h-2 bg-muted rounded">
                    <div
                      className="h-2 rounded bg-primary"
                      style={{
                        width: `${aiResult.confidence}%`,
                      }}
                    />
                  </div>
                  <div className="text-xs mt-1">
                    {aiResult.confidence}% CONFIDENCE
                  </div>
                </div>

                <div>
                  <div className="text-sm font-medium mb-1">
                    AI EXPLANATION
                  </div>
                  <ul className="list-disc ml-5 text-xs space-y-1">
                    {aiResult.reasons.map((r, i) => (
                      <li key={i}>{r.toUpperCase()}</li>
                    ))}
                  </ul>
                </div>
              </GlassCard>
            </div>
          )}
        </>
      )}
    </AppLayout>
  );
}
