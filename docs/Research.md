# Dastaavez AI — Research & Background Analysis (Research)

> **SIH 2026 · Challenge Label SIH26261**  
> **Status**: Verified Research Findings

---

## 1. Challenge Verification & Official Scope

* **Challenge Label**: SIH26261 (Smart India Hackathon 2026).
* **Target Domain**: AI-assisted regulatory document scrutiny, multi-document cross-verification, and fraud/anomaly detection for statutory bodies (AICTE, UGC, MCA, State Directorates).
* **Ground Truth Verification**:
  - The AICTE Approval Process Handbook (APH) undergoes periodic revisions (notably APH 2024-2027 released in late 2023).
  - While earlier handbooks emphasized static land area acreage (e.g. 1.5, 2.5, 4.0 acres depending on Metro/Urban/Rural), APH 2024–27 introduced built-up area and FSI-based allowances in major commercial urban zones.
  - *Honest Research Limitation*: In accordance with Section 2 of `MASTER_PROMPT.md`, because primary gazette notifications and official AICTE circulars are not bundled in this repo as official PDFs, land and reserve rules are categorized as `UNVERIFIED` or `DEMO-` until primary gazette text is verified on disk.

---

## 2. Competitor & Existing Tool Analysis

| Solution Type | Typical Tools | Capabilities | Critical Limitations |
|---|---|---|---|
| **Generic Document RAG** | ChatPDF, LangChain Q&A bots | Answers ad-hoc user questions from PDF embeddings. | Non-deterministic, prone to hallucination, no page-level citation lock, no rule evaluation, violates government data retention norms. |
| **OCR Ingestion Engines** | AWS Textract, Google Document AI | Extracts key-value pairs and raw tabular OCR. | High cost, cloud-dependent, requires paid API keys, no regulatory rule DSL, no cross-document conflict reconciliation. |
| **Specialized Research Projects** | DocTamper (CVPR 2023), Sunbird RC | Visual manipulation detection and verifiable digital credentials. | Highly specialized; Sunbird requires issuing-side infrastructure; DocTamper detects visual splices but doesn't reconcile legal clauses across multi-page deeds. |
| **Dastaavez AI** | **This Platform** | **Local-first, deterministic AST rule engine, cross-document reconciliation, synchronized split-screen citation viewer, and JCS SHA-256 audit hash chain.** | **Decision-support workbench; requires human reviewer for legal finality.** |

---

## 3. Supported vs. Tentative vs. Deferred Claims

* **Supported & Implemented**: Deterministic PDF text extraction, 4-tier claim provenance, pairwise cross-document conflict detection, AST rule evaluation, forensic container inspection, RFC 8785 canonicalized SHA-256 audit hash chain, and high-density reviewer workspace.
* **Tentative / Simulated**: Cloud government registry lookups (MCA/ITD) simulated via deterministic local mock adapters; multi-role identity switching modeled as demo context.
* **Deferred**: Physical document forgery detection from plain flatbed scans (unsupported by modern computer vision without spectral imaging); decentralized blockchain anchoring.

