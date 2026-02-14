from pydantic import BaseModel

class Proof(BaseModel):
    evidence_id: str
    evidence_hash: str
    uploader: str
    timestamp: int
    domain: str
