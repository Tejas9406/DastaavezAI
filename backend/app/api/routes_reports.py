from datetime import datetime
from typing import Dict, Any, Optional
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from backend.app.db.database import get_db
from backend.app.db.models import Application, Document, ExtractedClaim, Finding, ReviewDecision, AuditEvent
from backend.app.api.deps import get_demo_user_context

router = APIRouter(tags=["Reports"])


@router.get("/cases/{case_id}/report")
def generate_case_report(
    case_id: str,
    db: Session = Depends(get_db),
    context: Dict[str, str] = Depends(get_demo_user_context),
):
    app = db.query(Application).filter(Application.id == case_id).first()
    if not app:
        raise HTTPException(status_code=404, detail="Application dossier not found.")

    docs = db.query(Document).filter(Document.application_id == case_id).all()
    claims = db.query(ExtractedClaim).filter(ExtractedClaim.application_id == case_id).all()
    findings = db.query(Finding).filter(Finding.application_id == case_id).all()
    decisions = db.query(ReviewDecision).filter(ReviewDecision.application_id == case_id).all()
    audits = db.query(AuditEvent).filter(AuditEvent.application_id == case_id).order_by(AuditEvent.sequence_index.asc()).all()

    return {
        "report_metadata": {
            "title": "Institutional Regulatory Scrutiny & Compliance Report",
            "generated_at": datetime.utcnow().isoformat(),
            "generator_system": "Dastaavez AI Scrutiny Engine (v3.1.0)",
            "classification": "REGULATORY OFFICIAL SCRUTINY MEMO",
            "confidentiality_notice": "Strictly for statutory scrutiny committee use. Sensitive identifiers have been redacted.",
        },
        "case_overview": {
            "case_number": app.case_number,
            "institution_name": app.institution_name,
            "application_type": app.application_type,
            "current_status": app.status,
            "risk_score": app.risk_score,
            "submission_date": app.submitted_at.isoformat() if app.submitted_at else None,
        },
        "documents_audited": [
            {
                "file_name": d.file_name,
                "document_type": d.document_type,
                "sha256_hash": d.sha256_hash,
                "pages": d.page_count,
                "forensic_status": d.forensic_status,
                "processing_status": d.processing_status,
            }
            for d in docs
        ],
        "extracted_claims_summary": [
            {
                "claim_key": c.claim_key,
                "label": c.claim_label,
                "raw_value": c.extracted_raw_value,
                "normalized_value": c.normalized_value,
                "source_page": c.source_page,
                "provenance_tier": c.provenance_tier,
            }
            for c in claims
        ],
        "machine_findings": [
            {
                "severity": f.severity,
                "outcome": f.outcome,
                "summary": f.summary,
                "detailed_reason": f.detailed_reason,
                "source_document": f.source_document_name,
                "source_page": f.source_page,
                "source_snippet": f.source_snippet,
            }
            for f in findings
        ],
        "human_reviewer_dispositions": [
            {
                "decision": dec.decision,
                "target_type": dec.target_type,
                "reviewer_name": dec.reviewer_name,
                "reviewer_role": dec.reviewer_role,
                "justification_notes": dec.justification_notes,
                "recorded_at": dec.created_at.isoformat() if dec.created_at else None,
            }
            for dec in decisions
        ],
        "cryptographic_audit_trail": [
            {
                "sequence_index": a.sequence_index,
                "action": a.action,
                "actor": a.actor_name,
                "timestamp": a.timestamp.isoformat(),
                "entry_hash": a.entry_hash,
            }
            for a in audits
        ],
    }
