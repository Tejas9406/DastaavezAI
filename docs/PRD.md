# Dastaavez AI — Product Requirements Document (PRD)

> **SIH 2026 · Challenge Label SIH26261**  
> **Product Category**: Regulatory Intelligence & Document Verification Workbench  
> **Status**: Verified Specification

---

## 1. Problem Statement & Background

Regulatory bodies across India (such as AICTE, UGC, MCA, State Technical Boards, and Departmental Licensing Directorates) face an overwhelming annual influx of compliance dossiers during institutional affiliation, approval, and renewal cycles. 

Currently, human scrutiny committees manually cross-verify hundreds of multi-page legal documents (land registration deeds, building stability certificates, fire safety NOCs, society registration certificates, and audited balance sheets).

### Critical Failure Modes in Current Manual Workflows:
1. **Discrepancy Blindspots**: Contradictions across documents (e.g., land registered under a sponsoring society's previous name vs. new trust name on AICTE portal) are easily missed across 200+ pages.
2. **Reviewer Fatigue & Inconsistency**: Different scrutiny officers apply handbook rules with varying interpretations, subjective stringency, or outdated circular versions.
3. **Absence of Tamper-Evident Traceability**: Dispositions and defect notes lack an immutable, cryptographic chain of custody linking observations directly to the exact source page and verbatim snippet.
4. **Superficial "AI Summarizers"**: Generic LLM chatbots and off-the-shelf OCR tools generate hallucinated summaries without precise page/snippet citations, lack deterministic threshold enforcement, and violate statutory data privacy mandates.

---

## 2. Mission & Core Product Differentiator

**Dastaavez AI** is an evidence-backed regulatory document verification workbench. Its mission is to accelerate scrutiny throughput while elevating decision defensibility.

### The Core Differentiator: Working Evidence-to-Decision Trace
```
Uploaded Compliance Dossier
   ├──> Cryptographic Ingestion Hash (SHA-256) & Private Storage
   ├──> Text & Layout Parser (pypdf / pdfplumber)
   ├──> 4-Tier Provenance Claims (Facts, Normalized Values, Inferred, Human)
   ├──> Cross-Document Reconciliation Matrix
   ├──> Deterministic Versioned Rule AST Evaluation
   ├──> Split-Screen Synchronized Evidence Viewer
   ├──> Human Reviewer Disposition & Defect Memo
   └──> Tamper-Evident Canonicalized SHA-256 Audit Trail & PDF/Print Report
```

---

## 3. Users, Stakeholders & Jobs-to-be-Done (JTBD)

### 3.1 Primary Personas
1. **Senior Scrutiny Officer / Regulatory Reviewer (e.g., Dr. Rajesh Varma)**:
   * *Job*: Quickly inspect institutional applications, identify cross-document anomalies, verify land/financial thresholds against handbook norms, and issue formal deficiency or approval recommendations.
   * *Pain Point*: Manual page-flipping to cross-reference land deeds against affidavits; fear of missing hidden contradictions.
2. **Appellate / Vigilance Auditor (e.g., Smt. Ananya Sen)**:
   * *Job*: Audit past decisions, verify why an institution was flagged or cleared, inspect the exact rule version active at the time of evaluation, and confirm audit log integrity.
   * *Pain Point*: Altered records or lack of recorded reasoning for reviewer overrides.
3. **Institutional Applicant / College Principal (e.g., Pragati Institute)**:
   * *Job*: Pre-audit compliance documents prior to final submission to avoid regulatory rejection and delays.

---

## 4. Scope & Feature Requirements

### 4.1 In Scope (Phase 1–5 Deliverables)
* **Secure Intake Vault**: Multi-document upload (PDF/PNG/JPEG), magic byte verification, 15 MB limit, SHA-256 integrity fingerprinting.
* **Extraction & 4-Tier Provenance**: Text parsing with verified page numbers and character offsets. Coordinates stored only when real; coordinates stored as `null` when unavailable.
* **Deterministic Normalization**: Tested parsers for dates (ISO-8601), Indian currency (INR Lakhs/Crores), and entity legal suffixes (`Pvt Ltd` -> `Private Limited`).
* **Cross-Document Reconciliation**: Automated pair-wise entity and value comparison (e.g., Land Deed vs. Land Affidavit).
* **Constrained Rule Engine**: AST boolean evaluator with immutable rule versions and effective dates.
* **Decoupled Document Forensics**: Advisory container inspection (timestamps, `/Prev` incremental updates, software signatures) with benign explanation disclosures.
* **Tamper-Evident Audit Trail**: RFC 8785 canonicalized SHA-256 hash chain with a verifiable `/api/v1/audit/verify` integrity endpoint.
* **Split-Screen Reviewer Workspace**: High-density dark-mode interface with synchronized snippet highlighting.
* **Deterministic Fixtures**: Seeded clean case ("Pragati Technical Campus") and inconsistent case ("Vanguard Institute of Engineering").

### 4.2 Out of Scope / Explicit Non-Goals
* **No Autonomous Determinations**: The software never issues legally final sanctions or accuses institutions of criminal fraud.
* **No Real-Time Cloud Registry Hits**: Income Tax / MCA portals are simulated via local mock adapters to prevent unauthorized government scraping.
* **No External Blockchain**: Local hash chain provides tamper-evidence within the SQLite store; decentralized ledger anchoring is deferred.

---

## 5. Non-Functional Requirements & Security Policy

1. **Local-First & Zero Paid API Dependency**: 100% runnable offline on standard Windows/Linux workstations.
2. **Sensitive Data Redaction**: Strictly enforces approved placeholders:
   * `[Institution PAN Redacted]`
   * `[Govt ID Redacted]`
   * `[Aadhaar Redacted]`
3. **Accessibility**: High-contrast dark theme complying with WCAG 2.1 AA standards; keyboard navigable.
4. **Performance**: Ingestion and deterministic evaluation under 3 seconds per multi-page case.

