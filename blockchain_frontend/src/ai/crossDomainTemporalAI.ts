type Domain = "POLICE" | "LAB" | "COURT";

interface TemporalInput {
  domain: Domain;
  timestamp: number; // milliseconds
}

interface AIContext {
  hasHashMismatch: boolean;
  missingDomains: Domain[];
}

export interface TemporalResult {
  verdict:
    | "CLEAN"
    | "WARNING"
    | "SUSPICIOUS"
    | "INCOMPLETE_CHAIN"
    | "HIGH_RISK";
  confidence: number;
  reasons: string[];
}

const MAX_ALLOWED_GAP_MS = 10 * 60 * 1000; // 10 minutes

export function analyzeCrossDomainTemporalFlow(
  records: TemporalInput[],
  context: AIContext
): TemporalResult {
  const reasons: string[] = [];

  // 🚫 Missing domain = broken chain
  if (context.missingDomains.length > 0) {
    return {
      verdict: "INCOMPLETE_CHAIN",
      confidence: 95,
      reasons: [
        `Missing uploads from: ${context.missingDomains.join(", ")}`,
      ],
    };
  }

  // 🚨 Hash mismatch = HIGH RISK
  if (context.hasHashMismatch) {
    return {
      verdict: "HIGH_RISK",
      confidence: 92,
      reasons: [
        "Evidence hash mismatch detected across domains",
      ],
    };
  }

  // ⏱️ Time-based analysis (only if hashes are clean)
  const sorted = [...records].sort(
    (a, b) => a.timestamp - b.timestamp
  );

  for (let i = 1; i < sorted.length; i++) {
    const gap = sorted[i].timestamp - sorted[i - 1].timestamp;

    if (gap > MAX_ALLOWED_GAP_MS) {
      reasons.push(
        `Upload delay of ${Math.round(
          gap / 60000
        )} minutes between ${sorted[i - 1].domain} and ${
          sorted[i].domain
        }`
      );
    }
  }

  if (reasons.length > 0) {
    return {
      verdict: "WARNING",
      confidence: 75,
      reasons,
    };
  }

  // ✅ Everything clean
  return {
    verdict: "CLEAN",
    confidence: 98,
    reasons: ["Evidence integrity preserved across all domains"],
  };
}
