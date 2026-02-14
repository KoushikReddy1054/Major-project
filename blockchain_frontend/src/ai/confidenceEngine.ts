export function calculateConfidenceScore(params: {
  hashMismatch: boolean;
  missingDomains: string[];
  temporalVerdict: "VALID" | "SUSPICIOUS" | "INVALID_SEQUENCE";
}) {
  let score = 100;

  if (params.hashMismatch) score -= 40;
  if (params.missingDomains.length > 0) score -= 20;

  if (params.temporalVerdict === "SUSPICIOUS") score -= 5;
  if (params.temporalVerdict === "INVALID_SEQUENCE") score -= 25;

  return Math.max(0, Math.min(100, score));
}
