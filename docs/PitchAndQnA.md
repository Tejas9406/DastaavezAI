# Dastaavez AI — Pitch Script & Technical Jury Q&A

> **SIH 2026 · Challenge Label SIH26261**  
> **Status**: Verified Presentation Guide

---

## 1. Executive Summary & 3-Minute Demo Walkthrough

### 0:00 - 0:45: The Problem & The Anti-Hype Rationale
*"Good morning, esteemed jury. Every year, statutory regulators like AICTE, UGC, and State Technical Boards review thousands of complex multi-page institutional applications. Officers manually cross-verify land deeds against trust registrations, affidavits, and fire safety clearances. When AI tools are pitched for this, they almost always offer conversational chatbots or ungrounded OCR summaries that hallucinate, miss subtle contradictions, and cannot explain where a finding came from.*

*Dastaavez AI solves this with one uncompromising differentiator: a verifiable **evidence-to-decision trace**."*

### 0:45 - 2:00: Live Scrutiny Walkthrough
1. **Intake & Queue**: *"Here on our dashboard, we open an application for Vanguard Institute of Engineering."*
2. **Split-Screen Evidence Synchronizer**: *"Notice our split-screen review workspace. On the right, our deterministic rule engine evaluated the AICTE land requirement. It flagged an `INCONSISTENCY_DETECTED`."*
3. **One-Click Snippet Jump**: *"Clicking the finding instantly jumps the document viewer on the left directly to Page 2 of the Land Deed, highlighting the verbatim snippet: 'The total registered area comprises 2.50 Acres'. Cross-referencing this against the Land Affidavit on Page 1 reveals a 4.00 Acre claim—a clear cross-document discrepancy."*
4. **Advisory Forensics**: *"Notice our Forensics panel. It inspects PDF metadata and incremental updates, but treats them as weak advisory signals with cataloged benign explanations, never accusing an institution of fraud."*

### 2:00 - 3:00: Human Disposition & Tamper-Evident Audit Trail
5. **Human-in-the-Loop**: *"AI is decision support, not an autonomous judge. The scrutiny officer selects 'Request Clarification', enters mandatory rationale, and clicks Submit."*
6. **Cryptographic Hash Chain**: *"Every action appends a block to our RFC 8785 canonicalized SHA-256 hash chain. Opening our Audit tab and clicking 'Verify Chain' verifies the cryptographic integrity of every historical record."*
7. **Compliance Dossier**: *"We export a printable, tamper-evident compliance report ready for the executive council."*

---

## 2. Top 10 Technical Jury Questions & Defensible Answers

### Q1: "How does this differ from just sending documents into GPT-4 or Claude?"
**Answer**: Three fundamental reasons: First, privacy and sovereignty: Dastaavez AI operates 100% locally and offline without leaking institutional data or PAN/Aadhaar details to cloud APIs. Second, determinism: rule evaluation uses a strict boolean AST engine, not probabilistic next-token generation. Third, grounding: every finding is cryptographically tied to exact page numbers, character offsets, and verbatim snippets.

### Q2: "Can an attacker tamper with past reviewer decisions in your database?"
**Answer**: Every event is hashed using RFC 8785 canonicalized JSON and chained using SHA-256: $\text{Hash}_n = \text{SHA256}(\text{Index} \,\|\, \text{Timestamp} \,\|\, \text{Actor} \,\|\, \text{PayloadHash} \,\|\, \text{Hash}_{n-1})$. If a row in SQLite is modified, deleted, or reordered, our `/api/v1/audit/verify` endpoint immediately flags the exact corrupted block index. We also honestly disclose that defending against full database replacement requires external timestamping anchoring.

### Q3: "What if a document is an unsearchable scanned bitmap?"
**Answer**: If Tesseract OCR is installed on the host, it extracts text; if Tesseract is absent, the system does not hallucinate fake text or mock confidence scores. It flags the document as `OCR_UNAVAILABLE` and routes it to the manual entry queue.

### Q4: "Why are some of your rules labeled 'DEMO' or 'UNVERIFIED'?"
**Answer**: Regulators require legal precision. We independently verify rules against official gazette notifications. Rules where the exact official PDF circular has not been verified on disk are labeled `UNVERIFIED` and excluded from authoritative legal scoring, while testing benchmarks are labeled `DEMO-`. We never invent statutory laws.

### Q5: "How do you handle Indian date and currency formatting discrepancies?"
**Answer**: Our normalization engine converts varied date representations (`01/04/2024`, `April 1, 2024`, `2024-04-01`) into ISO-8601 strings and parses Indian numbering format (`Rs. 2.50 Cr`, `45 Lakhs`) into standard float amounts prior to comparison.

### Q6: "How do you protect sensitive data like Aadhaar and PAN?"
**Answer**: We enforce a strict sensitive-data redaction policy. All synthetic fixtures use only approved placeholders: `[Institution PAN Redacted]`, `[Govt ID Redacted]`, and `[Aadhaar Redacted]`. Our automated test suite includes a privacy scanner that verifies zero realistic digits exist across code, fixtures, or logs.

### Q7: "Why didn't you use microservices or Kubernetes?"
**Answer**: For scrutiny officers operating in departmental intranets or offline inspection laptops, a lightweight modular monolith (FastAPI + React + SQLite) provides zero-friction deployment, fast sub-second startup, and high reliability without DevOps overhead.

### Q8: "What if the PDF is password-protected or corrupt?"
**Answer**: Ingestion checks magic bytes and attempts structural parsing. Encrypted or corrupt files are rejected upfront with safe HTTP 422 diagnostic responses requesting an unencrypted certified copy.

### Q9: "Why is your role switcher labeled 'Simulated'?"
**Answer**: We believe in honest security engineering. In a local prototype without an enterprise SSO provider, role switching demonstrates multi-role workflows. Claiming a client-supplied header provides production-grade RBAC is deceptive, so we label it visibly as a demo identity context.

### Q10: "How fast does this evaluate a typical institutional dossier?"
**Answer**: In our local tests on standard hardware, a 4-document dossier is ingested, parsed, normalized, cross-reconciled, rule-checked, and logged in under 2.5 seconds.

