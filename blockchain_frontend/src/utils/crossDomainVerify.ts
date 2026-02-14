type Domain = "POLICE" | "LAB" | "COURT";

interface DomainEvidenceRecord {
  domain: Domain;
  evidenceHash: string;
}

interface VerificationResult {
  domain: Domain;
  status: "MATCH" | "MISMATCH" | "MISSING";
}

const ALL_DOMAINS: Domain[] = ["POLICE", "LAB", "COURT"];

/**
 * Cross-domain evidence integrity verification
 */
export function crossDomainVerify(
  records: DomainEvidenceRecord[]
): VerificationResult[] {
  const domainHashMap = new Map<Domain, string>();

  for (const record of records) {
    domainHashMap.set(record.domain, record.evidenceHash);
  }

  const existingHashes = Array.from(domainHashMap.values());

  // No uploads at all
  if (existingHashes.length === 0) {
    return ALL_DOMAINS.map((domain) => ({
      domain,
      status: "MISSING",
    }));
  }

  const referenceHash = existingHashes[0];

  return ALL_DOMAINS.map((domain) => {
    const hash = domainHashMap.get(domain);

    if (!hash) {
      return { domain, status: "MISSING" };
    }

    if (hash !== referenceHash) {
      return { domain, status: "MISMATCH" };
    }

    return { domain, status: "MATCH" };
  });
}
