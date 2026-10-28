from typing import Dict, Any, Optional
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel

from backend.app.db.database import get_db
from backend.app.db.models import Application, Finding, ReviewDecision
from backend.app.api.deps import require_reviewer_role
from backend.app.services.audit_chain import append_audit_event

router = APIRouter(tags=["Dispositions"])


class DispositionRequest(BaseModel):
    target_type: str  # APPLICATION, FINDING, DOCUMENT
    target_id: str
    decision: str  # APPROVED, REJECTED, CLARIFICATION_REQUESTED, DISMISSED, CONFIRMED
    justification_notes: str


@router.post("/cases/{case_id}/dispositions")
def record_disposition(
    case_id: str,
    req: DispositionRequest,
    db: Session = Depends(get_db),
    context: Dict[str, str] = Depends(require_reviewer_role),
):
    app = db.query(Application).filter(Application.id == case_id).first()
    if not app:
        raise HTTPException(status_code=404, detail="Application dossier not found.")

    if not req.justification_notes or len(req.justification_notes.strip()) < 5:
        raise HTTPException(
            status_code=422,
            detail="Mandatory justification notes must be provided (minimum 5 characters).",
        )

    # If target is finding, check existence
    if req.target_type == "FINDING":
        finding = db.query(Finding).filter(Finding.id == req.target_id, Finding.application_id == case_id).first()
        if not finding:
            raise HTTPException(status_code=404, detail="Target finding not found in this application.")

    # Record Decision
    decision_obj = ReviewDecision(
        application_id=case_id,
        target_type=req.target_type.upper(),
        target_id=req.target_id,
        decision=req.decision.upper(),
        reviewer_name=context["name"],
        reviewer_role=context["role"],
        justification_notes=req.justification_notes.strip(),
    )
    db.add(decision_obj)

    # Update application status if it was a case-level disposition
    if req.target_type == "APPLICATION":
        if req.decision.upper() == "APPROVED":
            app.status = "APPROVED"
        elif req.decision.upper() == "REJECTED":
            app.status = "DEFICIENCY_NOTICED"
        elif req.decision.upper() == "CLARIFICATION_REQUESTED":
            app.status = "CLARIFICATION_PENDING"

    db.commit()

    # Append to cryptographic audit chain
    audit_block = append_audit_event(
        db=db,
        actor_name=context["name"],
        actor_role=context["role"],
        action="DISPOSITION_RECORDED",
        payload={
            "case_id": case_id,
            "target_type": req.target_type.upper(),
            "target_id": req.target_id,
            "decision": req.decision.upper(),
            "justification": req.justification_notes.strip(),
        },
        application_id=case_id,
    )

    return {
        "status": "RECORDED",
        "decision_id": decision_obj.id,
        "case_status": app.status,
        "audit_sequence_index": audit_block.sequence_index,
        "audit_entry_hash": audit_block.entry_hash,
    }

