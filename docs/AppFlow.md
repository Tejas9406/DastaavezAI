# Dastaavez AI — Application Flows & User Journeys (AppFlow)

> **SIH 2026 · Challenge Label SIH26261**  
> **Status**: Verified Specification

---

## 1. End-to-End Scrutiny Flow (Reviewer Persona)

```mermaid
sequenceDiagram
    autonumber
    actor Officer as Scrutiny Officer
    participant UI as Reviewer Workspace
    participant API as FastAPI Backend
    participant Pipe as Extraction & Rule Engine
    participant Store as SQLite & Audit Chain

    Officer->>UI: Selects Application (e.g. Vanguard Institute)
    UI->>API: GET /api/v1/cases/{case_id}
    API->>Store: Query Case, Documents, Claims, Findings
    Store-->>API: Returns Dossier Data
    API-->>UI: Renders Split-Screen Workspace

    Officer->>UI: Clicks Finding "Land Deficit Detected"
    UI->>UI: Jump Document Viewer to Page 2 & Highlight Snippet
    Officer->>UI: Inspects Forensic Signal (Advisory Panel)
    Officer->>UI: Selects Disposition "REQUEST_CLARIFICATION"
    Officer->>UI: Enters Mandatory Justification: "Deed indicates 2.50 Acres vs 4.00 Acres required."
    UI->>API: POST /api/v1/cases/{case_id}/dispositions
    API->>Store: Persist ReviewDecision & Append Canonical Audit Hash Block
    Store-->>API: Audit Hash Block Committed
    API-->>UI: Returns Updated Case State & New Audit Event
    UI-->>Officer: Displays Confirmation & Updated Dossier Status
```

---

## 2. Document Intake & Automated Pipeline Flow

```mermaid
flowchart TD
    A[Upload File: PDF / Image] --> B{MIME & Magic Bytes Valid?}
    B -- No --> C[Reject with HTTP 422: Malformed File]
    B -- Yes --> D[Generate SHA-256 Fingerprint & Save UUID file]
    D --> E{Is PDF Scanned / Bitmap?}
    E -- Scanned without OCR --> F[Flag status: OCR_UNAVAILABLE & Queue for Manual Review]
    E -- Text-searchable PDF --> G[Extract text, genuine page numbers & character offsets]
    G --> H[Run Deterministic Normalizers: Dates, Currencies, Names]
    H --> I[Reconcile Claims Across Uploaded Documents]
    I --> J[Evaluate Pinned AST Rules]
    J --> K[Run Decoupled PDF Forensics: Metadata & Revision Analysis]
    K --> L[Record Extracted Claims, Findings & Advisory Signals in DB]
    L --> M[Append Ingestion Event to SHA-256 Audit Hash Chain]
```

---

## 3. Auditor & Rule Management Flows

### 3.1 Audit Chain Verification Journey
1. Auditor selects **Audit Trail** from the navigation bar.
2. UI calls `GET /api/v1/audit/verify`.
3. Backend iterates through every block from genesis ($Index = 1$) to head ($Index = N$).
4. For each block, backend recomputes:
   $$\text{ExpectedHash} = \text{SHA256}(\text{Index} \,\|\, \text{Timestamp} \,\|\, \text{Actor} \,\|\, \text{Action} \,\|\, \text{PayloadHash} \,\|\, \text{PrevHash})$$
5. If $\text{ExpectedHash} == \text{StoredHash}$ for all records, returns `status: "VALID"`. If any record fails, returns `status: "TAMPERED"` with the exact compromised block index.

### 3.2 Rule Versioning Flow
1. Admin opens **Regulatory Rules Catalog**.
2. Modifies rule threshold (e.g. adjusts rural land norm).
3. System prompts for revision rationale.
4. On save, the existing rule version is marked `archived` with `effective_end_date`.
5. A new rule version is generated with an incremented version string (e.g., `v2.0`) and active `effective_start_date`. Past evaluations remain permanently bound to the original rule version.

