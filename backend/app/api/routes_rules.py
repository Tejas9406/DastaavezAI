from datetime import datetime, date
from typing import List, Optional, Dict, Any
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel

from backend.app.db.database import get_db
from backend.app.db.models import Rule, RuleVersion
from backend.app.api.deps import get_demo_user_context, require_admin_role
from backend.app.services.audit_chain import append_audit_event

router = APIRouter(prefix="/rules", tags=["Rules"])


class RuleCreateRequest(BaseModel):
    rule_code: str
    title: str
    category: str
    registry_status: Optional[str] = "DEMO"
    description: str
    authority_source: Optional[str] = None
    ast_definition: Dict[str, Any]


class RuleVersionCreateRequest(BaseModel):
    ast_definition: Dict[str, Any]
    effective_start_date: Optional[str] = None


@router.get("")
def list_rules(
    category: Optional[str] = None,
    registry_status: Optional[str] = None,
    db: Session = Depends(get_db),
    context: Dict[str, str] = Depends(get_demo_user_context),
):
    query = db.query(Rule)
    if category:
        query = query.filter(Rule.category == category)
    if registry_status:
        query = query.filter(Rule.registry_status == registry_status)

    rules = query.order_by(Rule.rule_code.asc()).all()

    result = []
    for r in rules:
        active_version = (
            db.query(RuleVersion)
            .filter(RuleVersion.rule_id == r.id, RuleVersion.is_active == True)
            .first()
        )
        all_versions_count = db.query(RuleVersion).filter(RuleVersion.rule_id == r.id).count()

        result.append({
            "id": r.id,
            "rule_code": r.rule_code,
            "title": r.title,
            "category": r.category,
            "registry_status": r.registry_status,
            "description": r.description,
            "authority_source": r.authority_source,
            "versions_count": all_versions_count,
            "active_version": {
                "id": active_version.id if active_version else None,
                "version_number": active_version.version_number if active_version else None,
                "effective_start_date": active_version.effective_start_date.isoformat() if active_version and active_version.effective_start_date else None,
                "ast_definition": active_version.ast_definition if active_version else {},
            } if active_version else None,
        })
    return result


@router.post("")
def create_rule(
    req: RuleCreateRequest,
    db: Session = Depends(get_db),
    context: Dict[str, str] = Depends(require_admin_role),
):
    existing = db.query(Rule).filter(Rule.rule_code == req.rule_code).first()
    if existing:
        raise HTTPException(status_code=400, detail=f"Rule code '{req.rule_code}' already exists.")

    rule = Rule(
        rule_code=req.rule_code.strip(),
        title=req.title.strip(),
        category=req.category.strip(),
        registry_status=req.registry_status.upper(),
        description=req.description.strip(),
        authority_source=req.authority_source,
    )
    db.add(rule)
    db.flush()

    version = RuleVersion(
        rule_id=rule.id,
        version_number="v1.0",
        effective_start_date=date.today(),
        is_active=True,
        ast_definition=req.ast_definition,
    )
    db.add(version)
    db.commit()

    append_audit_event(
        db=db,
        actor_name=context["name"],
        actor_role=context["role"],
        action="RULE_CREATED",
        payload={
            "rule_id": rule.id,
            "rule_code": rule.rule_code,
            "title": rule.title,
            "registry_status": rule.registry_status,
        },
    )

    return {"id": rule.id, "rule_code": rule.rule_code, "status": "CREATED"}


@router.post("/{rule_id}/version")
def publish_rule_version(
    rule_id: str,
    req: RuleVersionCreateRequest,
    db: Session = Depends(get_db),
    context: Dict[str, str] = Depends(require_admin_role),
):
    rule = db.query(Rule).filter(Rule.id == rule_id).first()
    if not rule:
        raise HTTPException(status_code=404, detail="Rule not found.")

    # Archive previous active versions
    prev_versions = db.query(RuleVersion).filter(RuleVersion.rule_id == rule_id, RuleVersion.is_active == True).all()
    count = db.query(RuleVersion).filter(RuleVersion.rule_id == rule_id).count()

    today = date.today()
    for pv in prev_versions:
        pv.is_active = False
        pv.effective_end_date = today

    new_version_num = f"v{count + 1}.0"
    new_version = RuleVersion(
        rule_id=rule_id,
        version_number=new_version_num,
        effective_start_date=today,
        is_active=True,
        ast_definition=req.ast_definition,
    )
    db.add(new_version)
    db.commit()

    append_audit_event(
        db=db,
        actor_name=context["name"],
        actor_role=context["role"],
        action="RULE_VERSION_PUBLISHED",
        payload={
            "rule_id": rule_id,
            "rule_code": rule.rule_code,
            "version_number": new_version_num,
            "effective_date": today.isoformat(),
        },
    )

    return {
        "rule_id": rule_id,
        "rule_code": rule.rule_code,
        "new_version": new_version_num,
        "effective_start_date": today.isoformat(),
    }

