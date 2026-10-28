# 🏛️ Dastaavez AI — Regulatory Document Intelligence & Scrutiny Workbench
### SIH 2026 · Challenge Label SIH26261

[![Status: Operational](https://img.shields.io/badge/Status-Operational-brightgreen.svg)]()
[![Platform: Windows%20%7C%20Linux%20%7C%20macOS](https://img.shields.io/badge/Platform-Windows%20%7C%20Linux%20%7C%20macOS-blue.svg)]()
[![Backend: FastAPI%20%7C%20Python%203.12](https://img.shields.io/badge/Backend-FastAPI%20%7C%20Python%203.12-blue.svg)]()
[![Frontend: React%2018%20%7C%20Vite%20%7C%20Tailwind](https://img.shields.io/badge/Frontend-React%2018%20%7C%20Vite%20%7C%20Tailwind-purple.svg)]()
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)]()

> **Dastaavez AI** is an institutional regulatory document intelligence and scrutiny workbench. Built for statutory regulatory officers (AICTE, UGC, MCA, State Technical Boards), it accelerates institutional compliance audits while providing an uncompromising **evidence-to-decision trace**.

---

## 🌟 The Core Differentiator: Evidence-to-Decision Trace

Unlike generic conversational chatbots or off-the-shelf OCR tools that hallucinate or lack legal grounding, Dastaavez AI maintains a verifiable chain of custody:

```
Uploaded Compliance Dossier
   ├──> Cryptographic Ingestion Hash (SHA-256) & Private Storage
   ├──> Text & Layout Parser (pypdf / pdfplumber)
   ├──> 4-Tier Provenance Claims (Facts, Normalized Values, Inferred, Human)
   ├──> Cross-Document Reconciliation Matrix (Pairwise Discrepancies)
   ├──> Deterministic Versioned Rule AST Evaluation (Pure Boolean AST)
   ├──> Split-Screen Synchronized Evidence Viewer (One-Click Snippet Locator)
   ├──> Human Reviewer Disposition & Mandatory Defect Memo
   └──> Tamper-Evident Canonicalized SHA-256 Audit Trail (RFC 8785) & PDF Dossier
```

---

## ⚡ How to Run This Project

### Prerequisites
* **Python**: 3.11 or 3.12 (`python --version`)
* **Node.js**: v18+, v20+, or v24+ (`node -v` and `npm -v`)

---

### Option A: One-Click Startup (Recommended)

#### On Windows (PowerShell):
```powershell
.\run_local.ps1
```

#### On Linux / macOS (Bash):
```bash
chmod +x run_local.sh
./run_local.sh
```

This single command will:
1. Initialize the SQLite database (`dastaavez.db`).
2. Seed the initial regulatory rules and Genesis Block in the audit chain.
3. Ingest and evaluate both demo dossiers:
   - **Clean Case**: *Pragati Technical Campus* (0.0 Risk, 100% compliant)
   - **Inconsistent Case**: *Vanguard Institute of Engineering* (100.0 Risk, deliberate discrepancies)
4. Start the FastAPI backend at [`http://localhost:8000`](http://localhost:8000).
5. Start the Vite React frontend at [`http://localhost:5173`](http://localhost:5173).

---

### Option B: Step-by-Step Manual Startup

If you prefer to run the backend and frontend in separate terminal windows:

#### Terminal 1 — Backend (Python FastAPI):
```powershell
# 1. Install backend dependencies
python -m pip install -r backend/requirements.txt

# 2. Generate PDF fixtures (if not already generated)
python fixtures/generate_fixtures.py

# 3. Initialize database tables and seed regulatory rules
python -m backend.app.db.init_db

# 4. Ingest and evaluate the seeded demo dossiers
python -m backend.app.db.seed_demo_cases

# 5. Launch FastAPI server
python -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000 --reload
```
* Backend runs at: **`http://localhost:8000`**
* Interactive Swagger Docs: **`http://localhost:8000/docs`**

#### Terminal 2 — Frontend (React 18 + Vite + Tailwind):
```powershell
# 1. Enter frontend folder
cd frontend

# 2. Install dependencies
npm install

# 3. Start development server
npm run dev
```
* Scrutiny Workbench runs at: **`http://localhost:5173`**

---

## 🧪 Running Automated Tests & Quality Gates

### Run All Backend Tests (pytest):
```powershell
python -m pytest backend/tests -v
```
*Runs 21 automated tests covering:*
* Date, currency (INR Lakhs/Crores), and legal entity name normalization.
* Deterministic AST boolean rule evaluations (`PASS`, `FAIL`, `REQUIRES_REVIEW`).
* Missing value routing (missing claims evaluate to review; never coerced to zero).
* Document extraction edge cases (corrupt files, 0-byte PDFs, scanned bitmap fallback).
* Forensic container inspection and benign explanation disclosures.
* RFC 8785 SHA-256 audit hash chain integrity, tampering detection, and deletion detection.
* Role-based authorization enforcement (auditors blocked from reviewer dispositions with HTTP 403).
* Comprehensive privacy scanner asserting zero unredacted PAN/Aadhaar in fixtures or code.

### Run Frontend Production Build & Type-Check:
```powershell
npm --prefix frontend run build
```
*Builds production assets via TypeScript (`tsc`) and Vite with zero errors.*

---

## 🧭 Live Demonstration Walkthrough

1. **Dashboard Overview**:
   * Open `http://localhost:5173`.
   * Inspect regulatory intake metrics (Total Dossiers, In Scrutiny, Discrepancies Flagged).
2. **Clean Case Scrutiny (Pragati Technical Campus)**:
   * Click **"Launch Clean Case Scrutiny"**.
   * Note Risk Score: `0.0`. All statutory checks (`DEMO-LAND-01`, `DEMO-FIRE-NOC-02`, `DEMO-FIN-SOLV-01`) show `PASS`.
3. **Inconsistent Case Scrutiny (Vanguard Institute of Engineering)**:
   * Click **"Launch Discrepancy Scrutiny"**.
   * Note Risk Score: `100.0`. Findings list:
     - `[INCONSISTENCY_DETECTED] Cross-Document Legal Entity Name Mismatch` (*Vanguard Educational Trust* in Deed vs *Vanguard Technical Society* in Affidavit).
     - `[INCONSISTENCY_DETECTED] Contradictory Land Area Figures` (*2.50 Acres* in Deed vs *4.00 Acres* in Affidavit).
     - `[INCONSISTENCY_DETECTED] DEMO-FIRE-NOC-02` (Fire NOC expired 2024-03-15 prior to academic start 2024-06-30).
     - `[INCONSISTENCY_DETECTED] DEMO-FIN-SOLV-01` (Fixed assets Rs. 85 Lakhs vs Rs. 1.50 Cr statutory norm).
4. **Synchronized Citation Jump**:
   * Click **"Jump to Trace"** on the Land Area finding.
   * The left document viewer navigates directly to Page 2 of the Land Deed and highlights the verbatim citation in gold.
5. **Human Reviewer Disposition**:
   * Click **"Record Final Disposition"**. Select *Request Info*, type justification notes (*"Land Deed indicates 2.50 Acres vs 4.00 Acres asserted in affidavit"*), and commit.
   * Observe that the decision persists and immediately creates an immutable audit block.
6. **Audit Trail Verification**:
   * Click the **Audit Trail** tab.
   * Click **"Verify Cryptographic Hash Chain"**.
   * Observe the green badge: `CRYPTOGRAPHIC CHAIN VERIFIED — All blocks verified successfully with unbroken cryptographic linkage`.
7. **Compliance Dossier Export**:
   * Click **"Print Compliance Dossier"** to view and print the official regulatory memo distinguishing machine findings from human reviewer adjudications.

---

## 📚 Complete Documentation Suite
* [`docs/PRD.md`](docs/PRD.md): Product requirements, personas, JTBD, user stories.
* [`docs/TechSpec.md`](docs/TechSpec.md): Technical architecture, components, data flows, and version pinning.
* [`docs/AppFlow.md`](docs/AppFlow.md): Complete scrutiny, ingestion, and audit verification sequences.
* [`docs/Design.md`](docs/Design.md): "Government-Grade Light Institutional Workbench" design system, semantic palette, WCAG AA compliance.
* [`docs/Schema.md`](docs/Schema.md): SQLite relational schema, rule versioning, and canonical hash block structure.
* [`docs/ImplementationPlan.md`](docs/ImplementationPlan.md): Phased engineering roadmap and acceptance gates.
* [`docs/Research.md`](docs/Research.md): Regulatory background analysis and competitor comparison rubric.
* [`docs/API.md`](docs/API.md): Complete REST contracts, payload schemas, and status codes.
* [`docs/Testing.md`](docs/Testing.md): Critical test pyramid, extraction failure cases, and test results.
* [`docs/DECISIONS.md`](docs/DECISIONS.md): Architecture Decision Records (ADRs).
* [`docs/PitchAndQnA.md`](docs/PitchAndQnA.md): 3-minute pitch script, live demo walkthrough, and top 10 jury Q&A.
* [`tracker.md`](tracker.md): Execution ledger tracking all implementation milestones.

---

## 🔒 Security & Privacy Policy
* **Sensitive Identifier Redaction**: Enforces strict substitution using only approved placeholders: `[Institution PAN Redacted]`, `[Govt ID Redacted]`, `[Aadhaar Redacted]`.
* **Zero Secret Leakage**: Passwords, private tokens, and raw unredacted personal identifiers are never committed or logged.
* **Tamper-Evident Hash Chain**: Audit events are cryptographically linked using canonicalized SHA-256 blocks with an automated verification endpoint (`/api/v1/audit/verify`).
