from typing import Dict, Any
from fastapi import Header, HTTPException, Depends
from sqlalchemy.orm import Session
from backend.app.db.database import get_db


def get_demo_user_context(
    x_dastaavez_role: str = Header(default="reviewer", alias="X-Dastaavez-Role"),
    x_dastaavez_user: str = Header(default="Dr. Rajesh Varma (Simulated Reviewer)", alias="X-Dastaavez-User"),
) -> Dict[str, str]:
    """
    Extracts the simulated demo role and user name from incoming request headers.
    DISCLOSURE: This is a client-controlled demo role context for prototype workflow demonstration.
    It does not constitute production-grade authentication or security isolation.
    """
    valid_roles = {"reviewer", "auditor", "admin", "applicant"}
    normalized_role = x_dastaavez_role.lower().strip()

    if normalized_role not in valid_roles:
        normalized_role = "reviewer"

    return {
        "role": normalized_role,
        "name": x_dastaavez_user.strip(),
        "is_simulated": True,
    }


def require_reviewer_role(
    context: Dict[str, str] = Depends(get_demo_user_context),
) -> Dict[str, str]:
    """
    Demonstrates workflow enforcement: only a 'reviewer' context can record scrutiny dispositions.
    """
    if context["role"] not in {"reviewer", "admin"}:
        raise HTTPException(
            status_code=403,
            detail=f"Role '{context['role']}' is unauthorized for regulatory disposition recording. Required: 'reviewer' or 'admin'.",
        )
    return context


def require_admin_role(
    context: Dict[str, str] = Depends(get_demo_user_context),
) -> Dict[str, str]:
    """
    Demonstrates workflow enforcement: only an 'admin' context can publish new regulatory rules.
    """
    if context["role"] != "admin":
        raise HTTPException(
            status_code=403,
            detail=f"Role '{context['role']}' is unauthorized for rule modification. Required: 'admin'.",
        )
    return context

