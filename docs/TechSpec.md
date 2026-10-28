# Dastaavez AI — Technical Specification (TechSpec)

> **SIH 2026 · Challenge Label SIH26261**  
> **Architecture**: Modular Monolith  
> **Status**: Verified Engineering Blueprint

---

## 1. System Architecture & Topology

Dastaavez AI follows a local-first modular monolith architecture consisting of a Python FastAPI backend and a React/TypeScript Vite frontend.

```
┌────────────────────────────────────────────────────────────────────────┐
│                        DASTAAVEZ AI TOPOLOGY                           │
├────────────────────────────────────────────────────────────────────────┤
│  [ CLIENT WORKSPACE ] (Port 5173)                                      │
│  • React 18.3.1 + TypeScript 5.5 + Vite 5.4 + Tailwind CSS 3.4         │
│  • Lucide React + Native Document Canvas + Synchronized Snippet High   │
│                                                                        │
│                               ↕ Local HTTP REST / SSE                  │
│                                                                        │
│  [ CORE ENGINE ] (Port 8000)                                           │
│  • FastAPI 0.115 + Pydantic v2 + SQLAlchemy 2.0                        │
│  • SQLite with WAL mode (`dastaavez.db`)                               │
│  ├── Ingestion & Sanitization (`storage/documents/<case_id>/`)         │
│  ├── Extraction Pipeline (`pypdf 5.1+` / `pdfplumber 0.11+`)           │
│  ├── Claim Normalization Engine (Dates, Currencies, Entity Names)      │
│  ├── Constrained AST Rule Evaluator (Pure Boolean AST, No eval)        │
│  ├── Document Forensics Engine (PDF trailer & incremental updates)     │
│  └── Canonicalized SHA-256 Audit Hash Chain (RFC 8785 JCS)             │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Core Subsystems

### 2.1 Document Ingestion & Storage Pipeline
1. **Validation**: Enforces MIME type allowlist (`application/pdf`, `image/png`, `image/jpeg`), 15 MB size ceiling, and magic byte header inspection.
2. **Path Sanitization**: Files stored as UUIDs under `./storage/documents/<case_id>/<doc_id>.dat`.
3. **Integrity Fingerprinting**: Generates SHA-256 hash of raw byte payload on ingestion.

### 2.2 Text Extraction & Provenance Engine
* **Primary Extractor**: `pdfplumber` / `pypdf` parses genuine character streams, recording exact page numbers and verbatim text spans.
* **Coordinate Extraction**: Bounding boxes are captured only when `pdfplumber` returns physical character rects. If unavailable, coordinates are stored as `null`.
* **Nuanced Statuses**: Handles `EXTRACTED`, `MISSING`, `UNCERTAIN`, `OCR_UNAVAILABLE`, `CORRUPT_DOCUMENT`, `ENCRYPTED_DOCUMENT`, `EMPTY_DOCUMENT`, and `ROTATED_PAGE`.

### 2.3 Deterministic Rule Engine
* Evaluates structured conditions against normalized claims without arbitrary code execution.
* Conditions: `equals`, `not_equals`, `greater_than_or_equal`, `date_after`, `regex_match`.
* Rule Versioning: Rules are immutable once published. Updates create a new version with distinct effective dates.

### 2.4 Document Forensics Pipeline
* Decoupled from compliance rules.
* Analyzes PDF metadata (`CreationDate`, `ModDate`), `/Prev` cross-reference tables (detecting incremental revisions), and software producer signatures.
* Outputs advisory states: `NO_SIGNAL_OBSERVED`, `SIGNAL_OBSERVED`, or `INCONCLUSIVE` alongside cataloged benign explanations.

### 2.5 Audit Hash Chain (RFC 8785)
* Event payloads are canonicalized using RFC 8785 (sorted dictionary keys, UTF-8 encoded).
* $\text{EntryHash}_n = \text{SHA256}(\text{Index} \,\|\, \text{Timestamp} \,\|\, \text{Actor} \,\|\, \text{Action} \,\|\, \text{PayloadHash} \,\|\, \text{EntryHash}_{n-1})$.
* The `/api/v1/audit/verify` endpoint verifies chain continuity from genesis to head.

---

## 3. Technology Stack Versions & Compatibility

| Component | Library / Tool | Version | Justification |
|---|---|---|---|
| **Frontend Framework** | React | 18.3.1 | Maximum stability, wide ecosystem support, zero peer-dependency collisions. |
| **Bundler & Tooling** | Vite | 5.4.8 | High-speed local dev server and optimized production bundling. |
| **Styling** | Tailwind CSS | 3.4.13 | Stable component and typography utility system. |
| **Icons** | Lucide React | 0.446.0 | Clean, modern technical iconography. |
| **Backend Framework** | FastAPI | 0.115.0 | Async Python REST framework with automatic OpenAPI docs. |
| **Validation** | Pydantic | 2.9.2 | High-performance type validation. |
| **Database ORM** | SQLAlchemy | 2.0.35 | Modern typed ORM with transactional integrity. |
| **PDF Extraction** | pypdf / pdfplumber | 5.1.0 / 0.11.4 | 100% portable on Windows without MSVC C++ toolchains. |

