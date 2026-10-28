# Dastaavez AI — REST API Contracts (API)

> **SIH 2026 · Challenge Label SIH26261**  
> **Backend Base URL**: `http://localhost:8000/api/v1`  
> **Status**: Verified Specification

---

## 1. Authentication & Role Context Headers

In demo prototype mode, the active user context is passed via custom headers:
* `X-Dastaavez-Role`: `reviewer` (default), `auditor`, or `admin`.
* `X-Dastaavez-User`: Name string (e.g. `Dr. Rajesh Varma (Simulated)`).

---

## 2. Endpoints Catalog

### 2.1 Cases / Applications
* `GET /api/v1/cases`: List all active applications with filtering (`status`, `priority`).
* `POST /api/v1/cases`: Create a new application dossier.
  * Request Body: `{"institution_name": str, "application_type": str, "case_number": str}`
* `GET /api/v1/cases/{case_id}`: Retrieve detailed application state including documents, claims, findings, and review decisions.
* `POST /api/v1/cases/{case_id}/evaluate`: Trigger automated claim extraction, reconciliation, and rule evaluation.

### 2.2 Document Management
* `POST /api/v1/cases/{case_id}/documents/upload`: Multipart upload (`file`, `document_type`).
  * Enforces magic bytes, MIME whitelist, and 15 MB limit.
* `GET /api/v1/documents/{doc_id}/download`: Stream original uploaded document.
* `GET /api/v1/documents/{doc_id}/text`: Retrieve extracted text pages and metadata.

### 2.3 Regulatory Rules
* `GET /api/v1/rules`: List all regulatory rules with active versions and registry status (`AUTHORITATIVE`, `UNVERIFIED`, `DEMO`).
* `POST /api/v1/rules`: Create a new rule.
* `POST /api/v1/rules/{rule_id}/version`: Publish an updated immutable version with effective dates.

### 2.4 Reviewer Dispositions
* `POST /api/v1/cases/{case_id}/dispositions`: Record a human reviewer decision.
  * Request Body: `{"target_type": "APPLICATION"|"FINDING", "target_id": str, "decision": "APPROVED"|"REJECTED"|"CLARIFICATION_REQUESTED", "justification_notes": str}`
  * Automatically creates an audit event and appends to the SHA-256 hash chain.

### 2.5 Audit Trail & Verification
* `GET /api/v1/audit/events`: Paginated list of audit events.
* `GET /api/v1/audit/verify`: Recomputes the entire canonicalized SHA-256 hash chain from genesis block to head.
  * Response: `{"status": "VALID", "total_blocks": int, "genesis_hash": str, "head_hash": str}` or `{"status": "TAMPERED", "corrupted_block_index": int, "expected_hash": str, "found_hash": str}`.

### 2.6 Report Export
* `GET /api/v1/cases/{case_id}/report`: Returns structured compliance dossier ready for print/export, distinguishing automated findings from human reviewer decisions.

