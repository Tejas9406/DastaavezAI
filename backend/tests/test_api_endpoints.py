import pytest
from fastapi.testclient import TestClient
from backend.app.main import app

client = TestClient(app)


def test_health_check_endpoint():
    response = client.get("/api/v1/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "HEALTHY"
    assert data["version"] == "3.1.0"


def test_cases_listing_and_detail():
    response = client.get("/api/v1/cases")
    assert response.status_code == 200
    cases = response.json()
    assert isinstance(cases, list)
    assert len(cases) >= 2  # Seeded Pragati & Vanguard cases

    first_case = cases[0]
    detail_res = client.get(f"/api/v1/cases/{first_case['id']}")
    assert detail_res.status_code == 200
    detail = detail_res.json()
    assert detail["case_number"] == first_case["case_number"]
    assert "documents" in detail
    assert "claims" in detail
    assert "findings" in detail


def test_audit_verify_endpoint():
    response = client.get("/api/v1/audit/verify")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "VALID"
    assert data["total_blocks"] > 0
    assert "All audit blocks verified successfully" in data["message"]


def test_role_authorization_rejection():
    # Attempting to record disposition with 'auditor' role must be rejected with 403 Forbidden
    response = client.post(
        "/api/v1/cases/dummy-id/dispositions",
        headers={"X-Dastaavez-Role": "auditor"},
        json={
            "target_type": "APPLICATION",
            "target_id": "dummy-id",
            "decision": "APPROVED",
            "justification_notes": "Attempt by auditor to approve case.",
        },
    )
    assert response.status_code == 403
    assert "unauthorized for regulatory disposition recording" in response.json()["detail"]


def test_disposition_requires_mandatory_justification():
    # Fetch a valid case
    cases_res = client.get("/api/v1/cases")
    case_id = cases_res.json()[0]["id"]

    # Calling with reviewer role but empty justification notes must return 422
    response = client.post(
        f"/api/v1/cases/{case_id}/dispositions",
        headers={"X-Dastaavez-Role": "reviewer"},
        json={
            "target_type": "APPLICATION",
            "target_id": case_id,
            "decision": "APPROVED",
            "justification_notes": "",
        },
    )
    assert response.status_code == 422
    assert "Mandatory justification notes must be provided" in response.json()["detail"]
