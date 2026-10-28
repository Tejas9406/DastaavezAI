from typing import Dict, Any, Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from backend.app.db.database import get_db
from backend.app.db.models import AuditEvent
from backend.app.services.audit_chain import verify_audit_chain
from backend.app.api.deps import get_demo_user_context

router = APIRouter(prefix="/audit", tags=["Audit Trail"])


@router.get("/events")
def list_audit_events(
    application_id: Optional[str] = None,
    limit: int = Query(default=100, ge=1, le=500),
    db: Session = Depends(get_db),
    context: Dict[str, str] = Depends(get_demo_user_context),
):
    query = db.query(AuditEvent)
    if application_id:
        query = query.filter(AuditEvent.application_id == application_id)

    events = query.order_by(AuditEvent.sequence_index.desc()).limit(limit).all()

    return [
        {
            "id": e.id,
            "sequence_index": e.sequence_index,
            "timestamp": e.timestamp.isoformat(),
            "actor_name": e.actor_name,
            "actor_role": e.actor_role,
            "action": e.action,
            "application_id": e.application_id,
            "payload": e.payload_json,
            "payload_hash": e.payload_hash,
            "previous_entry_hash": e.previous_entry_hash,
            "entry_hash": e.entry_hash,
        }
        for e in events
    ]


@router.get("/verify")
def verify_chain_integrity(
    db: Session = Depends(get_db),
    context: Dict[str, str] = Depends(get_demo_user_context),
):
    """
    Verifies the entire canonicalized SHA-256 hash chain from genesis block to head.
    Detects single-record alterations, deletions, and sequence breaks.
    """
    return verify_audit_chain(db)

