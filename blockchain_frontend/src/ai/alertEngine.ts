export interface Alert {
  level: "VIOLATION" | "WARNING" | "INFO";
  message: string;
}

export function generateAlerts(params: {
  hashMismatch: boolean;
  missingDomains: string[];
  temporalVerdict: "VALID" | "SUSPICIOUS" | "INVALID_SEQUENCE";
}) {
  const alerts: Alert[] = [];

  if (params.hashMismatch) {
    alerts.push({
      level: "VIOLATION",
      message: "Cryptographic hash mismatch detected across domains.",
    });
  }

  if (params.missingDomains.length > 0) {
    alerts.push({
      level: "VIOLATION",
      message: `Missing evidence submissions from: ${params.missingDomains.join(", ")}`,
    });
  }

  if (params.temporalVerdict === "INVALID_SEQUENCE") {
    alerts.push({
      level: "VIOLATION",
      message: "Evidence submission order violates forensic chain-of-custody expectations.",
    });
  }

  if (params.temporalVerdict === "SUSPICIOUS") {
    alerts.push({
      level: "WARNING",
      message: "Uploads occurred at different times across domains.",
    });
  }

  if (alerts.length === 0) {
    alerts.push({
      level: "INFO",
      message: "No integrity violations detected. Evidence handling appears normal.",
    });
  }

  return alerts;
}
