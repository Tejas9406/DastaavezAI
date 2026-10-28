# Dastaavez AI — Database & Entity Schema (Schema)

> **SIH 2026 · Challenge Label SIH26261**  
> **Database**: SQLite with WAL Mode / PostgreSQL Compatible  
> **Status**: Verified Specification

---

## 1. Relational Entity-Relationship Model

```mermaid
erDiagram
    APPLICATION ||--o{ DOCUMENT : contains
    APPLICATION ||--o{ CLAIM : has
    APPLICATION ||--o{ FINDING : triggers
    APPLICATION ||--o{ REVIEW_DECISION : receives
    APPLICATION ||--o{ AUDIT_EVENT : logs
    DOCUMENT ||--o{ CLAIM : yields
    RULE ||--o{ RULE_VERSION : versioned_as
    RULE_VERSION ||--o{ FINDING : evaluates
    CLAIM ||--o{ FINDING : grounds
```

---

## 2. Table Definitions

### 2.1 `applications` (Case Dossiers)
* `id` (VARCHAR(36), PK): UUID.
* `case_number` (VARCHAR(64), UNIQUE): e.g. `"APP-2026-AICTE-091"`.
* `institution_name` (VARCHAR(255)): e.g. `"Pragati Technical Campus"`.
* `application_type` (VARCHAR(64)): e.g. `"Technical Institution Approval"`.
* `status` (VARCHAR(32)): `DRAFT`, `SUBMITTED`, `IN_SCRUTINY`, `DISPOSITION_RECORDED`.
* `risk_score` (FLOAT): Advisory compliance score (0.0 to 100.0).
* `submitted_at` (DATETIME): UTC timestamp.
* `updated_at` (DATETIME): UTC timestamp.

### 2.2 `documents` (Ingested Files)
* `id` (VARCHAR(36), PK): UUID.
* `application_id` (VARCHAR(36), FK -> applications.id).
* `document_type` (VARCHAR(64)): e.g. `"Land Registration Deed"`, `"Society Registration"`, `"Fire Safety NOC"`.
* `file_name` (VARCHAR(255)): Original uploaded filename.
* `file_path` (VARCHAR(512)): Relative path in private storage (`./storage/documents/...`).
* `file_size` (INTEGER): Bytes.
* `sha256_hash` (VARCHAR(64)): File integrity checksum.
* `mime_type` (VARCHAR(64)): e.g. `"application/pdf"`.
* `page_count` (INTEGER): Number of pages.
* `processing_status` (VARCHAR(32)): `PROCESSED`, `OCR_UNAVAILABLE`, `CORRUPT`, `ENCRYPTED`.
* `created_at` (DATETIME): UTC timestamp.

### 2.3 `extracted_claims` (4-Tier Claim Provenance)
* `id` (VARCHAR(36), PK): UUID.
* `document_id` (VARCHAR(36), FK -> documents.id).
* `application_id` (VARCHAR(36), FK -> applications.id).
* `claim_key` (VARCHAR(64)): e.g. `"land_area_acres"`, `"entity_legal_name"`, `"pan_number"`.
* `claim_label` (VARCHAR(128)): Human-readable label.
* `extracted_raw_value` (TEXT): Raw verbatim string from document.
* `normalized_value` (TEXT): Normalized string/float (ISO date, float acres, standard suffix).
* `provenance_tier` (VARCHAR(32)): `EXTRACTED_FACT`, `NORMALIZED_VALUE`, `INFERRED_VALUE`, `REVIEWER_ENTERED`.
* `source_page` (INTEGER): Genuine 1-based page number.
* `source_snippet` (TEXT): Verbatim surrounding text sentence.
* `bounding_box` (JSON, NULLABLE): Genuine coordinates `{x, y, w, h}` or `null` if not provided.
* `confidence` (FLOAT): Parser confidence score.
* `created_at` (DATETIME): UTC timestamp.

### 2.4 `rules` & `rule_versions` (Deterministic Rules)
* `rules.id` (VARCHAR(36), PK): UUID.
* `rules.rule_code` (VARCHAR(64), UNIQUE): e.g. `"DEMO-LAND-01"`.
* `rules.title` (VARCHAR(255)): Title.
* `rules.category` (VARCHAR(64)): `"Land & Infrastructure"`, `"Corporate Entity"`, `"Financial"`.
* `rules.registry_status` (VARCHAR(32)): `AUTHORITATIVE`, `UNVERIFIED`, `DEMO`.
* `rule_versions.id` (VARCHAR(36), PK): UUID.
* `rule_versions.rule_id` (VARCHAR(36), FK -> rules.id).
* `rule_versions.version_number` (VARCHAR(32)): e.g. `"v1.0"`.
* `rule_versions.effective_start_date` (DATE): UTC date.
* `rule_versions.effective_end_date` (DATE, NULLABLE): UTC date.
* `rule_versions.ast_definition` (JSON): Strict condition tree.
* `rule_versions.is_active` (BOOLEAN): Active status flag.

### 2.5 `findings` (Evidence-Linked Observations)
* `id` (VARCHAR(36), PK): UUID.
* `application_id` (VARCHAR(36), FK -> applications.id).
* `rule_version_id` (VARCHAR(36), FK -> rule_versions.id, NULLABLE).
* `finding_type` (VARCHAR(32)): `RULE_EVALUATION`, `CROSS_DOC_DISCREPANCY`, `FORENSIC_SIGNAL`.
* `severity` (VARCHAR(32)): `CRITICAL`, `WARNING`, `ADVISORY`, `INFO`.
* `outcome` (VARCHAR(32)): `PASS`, `INCONSISTENCY_DETECTED`, `REQUIRES_REVIEW`, `SIGNAL_OBSERVED`.
* `summary` (VARCHAR(255)): Concise observation statement.
* `detailed_reason` (TEXT): Technical explanation.
* `evidence_claim_ids` (JSON): Array of referenced claim UUIDs.
* `source_document_name` (VARCHAR(255)): Document name.
* `source_page` (INTEGER): Page number.
* `source_snippet` (TEXT): Verbatim snippet.
* `created_at` (DATETIME): UTC timestamp.

### 2.6 `review_decisions` (Human Dispositions)
* `id` (VARCHAR(36), PK): UUID.
* `application_id` (VARCHAR(36), FK -> applications.id).
* `target_type` (VARCHAR(32)): `APPLICATION`, `FINDING`, `DOCUMENT`.
* `target_id` (VARCHAR(36)): ID of target entity.
* `decision` (VARCHAR(32)): `APPROVED`, `REJECTED`, `CLARIFICATION_REQUESTED`, `DISMISSED`.
* `reviewer_name` (VARCHAR(128)): Reviewer identifier.
* `reviewer_role` (VARCHAR(64)): Reviewer role context.
* `justification_notes` (TEXT): Mandatory human reasoning.
* `created_at` (DATETIME): UTC timestamp.

### 2.7 `audit_events` (Canonicalized SHA-256 Hash Chain)
* `id` (VARCHAR(36), PK): UUID.
* `sequence_index` (INTEGER, UNIQUE): 1, 2, 3...
* `timestamp` (DATETIME): UTC timestamp.
* `actor_name` (VARCHAR(128)): e.g. `"Dr. Rajesh Varma (Simulated Reviewer)"`.
* `actor_role` (VARCHAR(64)): e.g. `"reviewer"`.
* `action` (VARCHAR(64)): e.g. `"DISPOSITION_RECORDED"`, `"DOCUMENT_INGESTED"`.
* `application_id` (VARCHAR(36), NULLABLE): Related case.
* `payload_json` (TEXT): RFC 8785 canonicalized JSON string.
* `payload_hash` (VARCHAR(64)): SHA-256 of canonicalized payload.
* `previous_entry_hash` (VARCHAR(64)): SHA-256 of previous block (Genesis has fixed seed).
* `entry_hash` (VARCHAR(64)): SHA-256 of composite block.

