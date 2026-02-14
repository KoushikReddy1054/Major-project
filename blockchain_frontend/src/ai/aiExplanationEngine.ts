export type AIVerdict = "CLEAN" | "SUSPICIOUS" | "HIGH_RISK";

interface ExplanationInput {
  hashMismatch: boolean;
  missingDomains: string[];
  temporalVerdict: "VALID" | "SUSPICIOUS" | "INVALID_SEQUENCE";
}

export function generateCourtFriendlyExplanation({
  hashMismatch,
  missingDomains,
  temporalVerdict,
}: ExplanationInput) {
  if (hashMismatch) {
    return "The cryptographic hash values differ across domains, which indicates that the evidence content is not identical between submissions.";
  }

  if (missingDomains.length > 0) {
    return "The evidence was not submitted by all participating domains. Absence of submissions prevents full integrity confirmation.";
  }

  if (temporalVerdict === "INVALID_SEQUENCE") {
    return "The order and timing of evidence submissions across domains is inconsistent with standard forensic workflows.";
  }

  if (temporalVerdict === "SUSPICIOUS") {
    return "Minor variations in submission timing were observed. Such differences commonly occur during independent domain processing and do not by themselves indicate tampering.";
  }

  return "The cryptographic hash of the evidence matches across all participating domains. Observed timing and metadata variations are consistent with independent forensic workflows and do not indicate tampering.";
}
