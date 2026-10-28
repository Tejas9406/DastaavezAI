from typing import List, Optional, Dict, Any
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel

from backend.app.db.database import get_db
from backend.app.db.models import Application, Document, ExtractedClaim, Finding, ReviewDecision, Rule, RuleVersion
from backend.app.api.deps import get_demo_user_context
from backend.app.services.reconciler import reconcile_case_claims
from backend.app.services.audit_chain import append_audit_event

router = APIRouter(prefix="/cases", tags=["Cases"])


class CaseCreateRequest(BaseModel):
    institution_name: str
    application_type: Optional[str] = "Technical Institution Approval"
    case_number: Optional[str] = None
    priority: Optional[str] = "MEDIUM"


@router.get("")
def list_cases(
    status: Optional[str] = None,
    priority: Optional[str] = None,
    db: Session = Depends(get_db),
    context: Dict[str, str] = Depends(get_demo_user_context),
):
    query = db.query(Application)
    if status:
        query = query.filter(Application.status == status)
    if priority:
        query = query.filter(Application.priority == priority)

    cases = query.order_by(Application.submitted_at.desc()).all()

    result = []
    for c in cases:
        doc_count = db.query(Document).filter(Document.application_id == c.id).count()
        findings_count = db.query(Finding).filter(Finding.application_id == c.id).count()
        inconsistencies_count = db.query(Finding).filter(
            Finding.application_id == c.id,
            Finding.outcome == "INCONSISTENCY_DETECTED"
        ).count()

        result.append({
            "id": c.id,
            "case_number": c.case_number,
            "institution_name": c.institution_name,
            "application_type": c.application_type,
            "status": c.status,
            "priority": c.priority,
            "risk_score": c.risk_score,
            "document_count": doc_count,
            "findings_count": findings_count,
            "inconsistencies_count": inconsistencies_count,
            "submitted_at": c.submitted_at.isoformat() if c.submitted_at else None,
            "updated_at": c.updated_at.isoformat() if c.updated_at else None,
        })
    return result


@router.post("")
def create_case(
    req: CaseCreateRequest,
    db: Session = Depends(get_db),
    context: Dict[str, str] = Depends(get_demo_user_context),
):
    # Generate case number if omitted
    case_num = req.case_number
    if not case_num:
        count = db.query(Application).count() + 1
        case_num = f"APP-2026-AICTE-{count:04d}"

    # Verify uniqueness
    existing = db.query(Application).filter(Application.case_number == case_num).first()
    if existing:
        raise HTTPException(status_code=400, detail=f"Case number '{case_num}' already exists.")

    new_app = Application(
        case_number=case_num,
        institution_name=req.institution_name.strip(),
        application_type=req.application_type,
        priority=req.priority.upper(),
        status="SUBMITTED",
        risk_score=0.0,
    )
    db.add(new_app)
    db.commit()
    db.refresh(new_app)

    # Append audit log
    append_audit_event(
        db=db,
        actor_name=context["name"],
        actor_role=context["role"],
        action="CASE_CREATED",
        payload={
            "case_id": new_app.id,
            "case_number": new_app.case_number,
            "institution_name": new_app.institution_name,
        },
        application_id=new_app.id,
    )

    return {
        "id": new_app.id,
        "case_number": new_app.case_number,
        "institution_name": new_app.institution_name,
        "status": new_app.status,
    }


@router.get("/{case_id}")
def get_case_detail(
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
    decisions = db.query(ReviewDecision).filter(ReviewDecision.application_id == case_id).order_by(ReviewDecision.created_at.desc()).all()

    return {
        "id": app.id,
        "case_number": app.case_number,
        "institution_name": app.institution_name,
        "application_type": app.application_type,
        "status": app.status,
        "priority": app.priority,
        "risk_score": app.risk_score,
        "submitted_at": app.submitted_at.isoformat() if app.submitted_at else None,
        "documents": [
            {
                "id": d.id,
                "document_type": d.document_type,
                "file_name": d.file_name,
                "file_size": d.file_size,
                "sha256_hash": d.sha256_hash,
                "page_count": d.page_count,
                "processing_status": d.processing_status,
                "forensic_status": d.forensic_status,
                "forensic_details": d.forensic_details,
                "created_at": d.created_at.isoformat() if d.created_at else None,
            }
            for d in docs
        ],
        "claims": [
            {
                "id": c.id,
                "document_id": c.document_id,
                "claim_key": c.claim_key,
                "claim_label": c.claim_label,
                "extracted_raw_value": c.extracted_raw_value,
                "normalized_value": c.normalized_value,
                "provenance_tier": c.provenance_tier,
                "source_page": c.source_page,
                "source_snippet": c.source_snippet,
                "bounding_box": c.bounding_box,
                "confidence": c.confidence,
            }
            for c in claims
        ],
        "findings": [
            {
                "id": f.id,
                "finding_type": f.finding_type,
                "severity": f.severity,
                "outcome": f.outcome,
                "summary": f.summary,
                "detailed_reason": f.detailed_reason,
                "source_document_name": f.source_document_name,
                "source_page": f.source_page,
                "source_snippet": f.source_snippet,
                "evidence_claim_ids": f.evidence_claim_ids,
            }
            for f in findings
        ],
        "decisions": [
            {
                "id": dec.id,
                "target_type": dec.target_type,
                "target_id": dec.target_id,
                "decision": dec.decision,
                "reviewer_name": dec.reviewer_name,
                "reviewer_role": dec.reviewer_role,
                "justification_notes": dec.justification_notes,
                "created_at": dec.created_at.isoformat() if dec.created_at else None,
            }
            for dec in decisions
        ],
    }


@router.post("/{case_id}/evaluate")
def evaluate_case(
    case_id: str,
    db: Session = Depends(get_db),
    context: Dict[str, str] = Depends(get_demo_user_context),
):
    """
    Triggers deterministic claim reconciliation and versioned rule evaluation.
    Updates application findings and appends an evaluation event to the audit hash chain.
    """
    app = db.query(Application).filter(Application.id == case_id).first()
    if not app:
        raise HTTPException(status_code=404, detail="Application dossier not found.")

    docs = db.query(Document).filter(Document.application_id == case_id).all()
    claims = db.query(ExtractedClaim).filter(ExtractedClaim.application_id == case_id).all()

    # Load active rule versions
    active_versions = (
        db.query(RuleVersion, Rule)
        .join(Rule, Rule.id == RuleVersion.rule_id)
        .filter(RuleVersion.is_active == True)
        .all()
    )

    rules_meta = [
        {
            "version_id": v.id,
            "rule_code": r.rule_code,
            "title": r.title,
            "category": r.category,
            "ast_definition": v.ast_definition,
        }
        for v, r in active_versions
    ]

    claims_data = [
        {
            "id": c.id,
            "document_id": c.document_id,
            "claim_key": c.claim_key,
            "extracted_raw_value": c.extracted_raw_value,
            "normalized_value": c.normalized_value,
            "source_page": c.source_page,
            "source_snippet": c.source_snippet,
        }
        for c in claims
    ]

    docs_meta = [{"id": d.id, "file_name": d.file_name} for d in docs]

    # Reconcile claims and evaluate rules
    reconciled_findings = reconcile_case_claims(claims_data, rules_meta, docs_meta)

    # Clear prior findings and save newly generated ones
    db.query(Finding).filter(Finding.application_id == case_id).delete()

    inconsistency_count = 0
    for rf in reconciled_findings:
        if rf["outcome"] == "INCONSISTENCY_DETECTED":
            inconsistency_count += 1

        f_obj = Finding(
            application_id=case_id,
            rule_version_id=rf.get("rule_version_id"),
            finding_type=rf["finding_type"],
            severity=rf["severity"],
            outcome=rf["outcome"],
            summary=rf["summary"],
            detailed_reason=rf["detailed_reason"],
            evidence_claim_ids=rf.get("evidence_claim_ids"),
            source_document_name=rf.get("source_document_name"),
            source_page=rf.get("source_page"),
            source_snippet=rf.get("source_snippet"),
        )
        db.add(f_obj)

    # Update case status and risk score
    app.status = "IN_SCRUTINY"
    app.risk_score = round(min(100.0, inconsistency_count * 35.0), 1)
    db.commit()

    # Append evaluation audit block
    append_audit_event(
        db=db,
        actor_name=context["name"],
        actor_role=context["role"],
        action="CASE_EVALUATED",
        payload={
            "case_id": case_id,
            "total_findings": len(reconciled_findings),
            "inconsistencies": inconsistency_count,
            "risk_score": app.risk_score,
        },
        application_id=case_id,
    )

    return {
        "status": "EVALUATED",
        "total_findings": len(reconciled_findings),
        "inconsistencies_detected": inconsistency_count,
        "case_status": app.status,
        "risk_score": app.risk_score,
    }

