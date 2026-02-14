from app.blockchain.evidence import get_evidence_from_domain

DOMAINS = ["police", "lab", "court"]

def validate_evidence_across_domains(evidence_id: str):
    results = {}
    hashes = []

    for domain in DOMAINS:
        try:
            data = get_evidence_from_domain(domain, evidence_id)
            evidence_hash = data["evidence_hash"]
            results[domain] = {
                "status": "FOUND",
                "hash": evidence_hash
            }
            hashes.append(evidence_hash)
        except Exception:
            results[domain] = {
                "status": "NOT_FOUND",
                "hash": None
            }

    # Determine overall status
    unique_hashes = set(hashes)

    if len(hashes) != len(DOMAINS):
        overall_status = "INCOMPLETE"
    elif len(unique_hashes) == 1:
        overall_status = "VERIFIED"
    else:
        overall_status = "TAMPERED"

    # Add match/mismatch info
    for domain in results:
        if results[domain]["status"] == "FOUND":
            results[domain]["result"] = (
                "MATCH" if overall_status == "VERIFIED" else "MISMATCH"
            )
        else:
            results[domain]["result"] = "MISSING"

    return {
        "evidence_id": evidence_id,
        "overall_status": overall_status,
        "domains": results
    }
