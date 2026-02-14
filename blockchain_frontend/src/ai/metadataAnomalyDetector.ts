import { FileMetadata } from "@/ai/metadataExtractor";

export type IntegrityVerdict = "CLEAN" | "SUSPICIOUS" | "HIGH_RISK";

export interface AnomalyResult {
  verdict: IntegrityVerdict;
  confidence: number; // 0.0 - 1.0
  reasons: string[];
}

/**
 * Deterministic, explainable anomaly detection
 */
export function detectMetadataAnomalies(
  metadata: FileMetadata,
  blockchainTimestamp?: number
): AnomalyResult {
  const reasons: string[] = [];
  let score = 0;

  // Rule 1: Modified after creation (temporal inconsistency)
  if (
    metadata.createdAt &&
    metadata.modifiedAt &&
    metadata.modifiedAt > metadata.createdAt
  ) {
    score += 0.25;
    reasons.push("File modified after creation");
  }

  // Rule 2: Blockchain time earlier than file modification
  if (
    blockchainTimestamp &&
    metadata.modifiedAt &&
    blockchainTimestamp < metadata.modifiedAt
  ) {
    score += 0.3;
    reasons.push("Blockchain timestamp earlier than file modification");
  }

  // Rule 3: Missing metadata (common after re-encoding)
  if (!metadata.fileType || metadata.fileType === "unknown") {
    score += 0.15;
    reasons.push("Missing or unknown file type metadata");
  }

  // Rule 4: Suspiciously small metadata footprint
  if (metadata.fileSizeKB < 5) {
    score += 0.1;
    reasons.push("Unusually small file size for evidence");
  }

  // Verdict mapping
  let verdict: IntegrityVerdict = "CLEAN";
  if (score >= 0.6) verdict = "HIGH_RISK";
  else if (score >= 0.25) verdict = "SUSPICIOUS";

  return {
    verdict,
    confidence: Math.min(1, Number(score.toFixed(2))),
    reasons,
  };
}
