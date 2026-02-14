from pydantic import BaseModel
from typing import Dict, Optional

class DomainValidation(BaseModel):
    status: str
    result: str
    hash: Optional[str]

class ValidationResponse(BaseModel):
    evidence_id: str
    overall_status: str
    domains: Dict[str, DomainValidation]
