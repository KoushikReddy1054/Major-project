from fastapi import FastAPI, HTTPException
from app.blockchain.evidence import get_evidence_from_domain
from app.blockchain.validation import validate_evidence_across_domains
from app.models.proof import Proof
from app.models.validation import ValidationResponse

app = FastAPI(
    title="Cross-Domain Evidence Verification API",
    description="Backend for blockchain-based cross-domain evidence validation",
    version="1.0.0"
)

@app.get("/")
def root():
    return {
        "status": "Backend running",
        "phase": "Phase 5"
    }

# ---- Read evidence from a single domain ----
@app.get("/evidence/{domain}/{evidence_id}", response_model=Proof)
def read_evidence(domain: str, evidence_id: str):
    try:
        data = get_evidence_from_domain(domain, evidence_id)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

    return Proof(
        evidence_id=evidence_id,
        evidence_hash=data["evidence_hash"],
        uploader=str(data["uploader"]),
        timestamp=data["timestamp"],
        domain=domain
    )

# ---- Cross-domain validation ----
@app.get("/validate/{evidence_id}", response_model=ValidationResponse)
def validate_evidence(evidence_id: str):
    try:
        result = validate_evidence_across_domains(evidence_id)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
