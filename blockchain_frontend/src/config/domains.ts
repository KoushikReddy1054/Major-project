export interface DomainEvidenceRecord {
  domain: "POLICE" | "LAB" | "COURT";
  evidenceId: string;
  hash: string;
  verifiedAt: number;
}
