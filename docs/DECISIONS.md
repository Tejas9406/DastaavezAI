# Dastaavez AI — Architecture Decision Records (DECISIONS)

> **SIH 2026 · Challenge Label SIH26261**  
> **Status**: Verified Decision Log

---

## ADR-001: Modular Monolith vs. Microservices
* **Context**: Need a reliable, easily reproducible architecture for local deployment without Docker or Kubernetes overhead.
* **Decision**: Selected a Modular Monolith with a Python FastAPI backend (Port 8000) and a React/TypeScript Vite frontend (Port 5173).
* **Consequences**: Zero complex container orchestration; instant local start on Windows; single SQLite database file.

---

## ADR-002: Pure-Python PDF Extraction over Native C++ Bindings
* **Context**: Many PDF libraries (PyMuPDF, Poppler bindings) require Microsoft Visual C++ Build Tools on Windows, causing installation failures.
* **Decision**: Adopt pure-Python `pypdf 5.1+` and `pdfplumber 0.11+` for text and layout extraction.
* **Consequences**: Guarantees frictionless `pip install` on any standard Windows PC with zero compilation failures.

---

## ADR-003: Pure AST Deterministic Rule Engine vs. Python `eval()`
* **Context**: Regulatory rules must be dynamically evaluated against extracted claims without introducing remote code execution vulnerabilities.
* **Decision**: Implemented an Abstract Syntax Tree (AST) evaluator processing pure JSON conditions (`equals`, `greater_than_or_equal`, `regex_match`).
* **Consequences**: Absolute protection against prompt injection or malicious code injection via rule definitions.

---

## ADR-004: Decoupling Document Forensics from Statutory Compliance
* **Context**: Software signatures (Photoshop), compression artifacts, and timestamp anomalies in PDFs are weak indicators with frequent benign explanations.
* **Decision**: Decouple forensics into a dedicated advisory signal panel. Never use forensic signals to accuse an institution of fraud or automatically fail a statutory rule.
* **Consequences**: High credibility with regulatory officers; avoids catastrophic false positives.

---

## ADR-005: Canonicalized RFC 8785 SHA-256 Hash Chain vs. External Blockchain
* **Context**: Audit events must be tamper-evident, but running an external blockchain node is impractical for a local offline workstation.
* **Decision**: Implement a canonicalized SHA-256 hash chain using RFC 8785 JSON Canonicalization Scheme within SQLite.
* **Consequences**: Provides verifiable tamper-evidence against database modification, while honestly acknowledging that defending against full database replacement requires external timestamping (deferred).

