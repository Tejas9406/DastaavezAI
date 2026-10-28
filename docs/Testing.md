# Dastaavez AI — Testing & Verification Strategy (Testing)

> **SIH 2026 · Challenge Label SIH26261**  
> **Status**: Verified Test Strategy & Test Suite Specification

---

## 1. Test Pyramid & Quality Gates

The testing strategy ensures that every claim made in the product documentation is backed by automated or reproducible verification:

```
          / \
         / E2E \       --> Single-Command Launch & Workflow Verification
        /-------\
       / Integr. \     --> API Routes, Ingestion Pipeline & Audit Chain
      /-----------\
     /    Unit     \   --> Normalizers, AST Rules, Redaction Scanners
    /---------------\
```

---

## 2. Automated Critical Test Suite

| Test Identifier | Scope | Verification Target |
|---|---|---|
| `test_normalization_dates` | Unit | Standardizes `DD/MM/YYYY`, `MM-DD-YYYY`, and textual dates into ISO-8601 strings. |
| `test_normalization_currency` | Unit | Parses Indian currency strings (`Rs. 2.50 Cr`, `45 Lakhs`) into standard float amounts. |
| `test_normalization_entity_names`| Unit | Standardizes casing, whitespace, and legal entity suffixes (`Pvt Ltd` -> `Private Limited`). |
| `test_ast_rule_evaluation_pass` | Unit | Asserts `PASS` outcome when claims satisfy configured thresholds. |
| `test_ast_rule_evaluation_fail` | Unit | Asserts `INCONSISTENCY_DETECTED` when claims violate configured thresholds. |
| `test_rule_missing_value_handling`| Unit | Asserts that missing values evaluate to `REQUIRES_REVIEW` and are never coerced to `0` or `false`. |
| `test_extraction_corrupt_pdf` | Integration | Confirms malformed PDF payloads return HTTP 422 with `CORRUPT_DOCUMENT_REJECTED`. |
| `test_extraction_ocr_unavailable`| Integration | Confirms scanned image PDFs without local Tesseract return `OCR_UNAVAILABLE` without faking text. |
| `test_extraction_empty_pdf` | Integration | Confirms 0-page or empty text PDFs trigger `EMPTY_DOCUMENT_WARNING`. |
| `test_audit_hash_chain_valid` | Integration | Recomputes full SHA-256 chain from genesis block and asserts `VALID` status. |
| `test_audit_hash_chain_detects_payload_tampering` | Integration | Directly alters a single database row and asserts `/verify` catches the exact tampered index. |
| `test_audit_hash_chain_detects_deletion` | Integration | Deletes a middle record and asserts `/verify` catches broken linkage. |
| `test_simulated_role_context_workflow` | Integration | Asserts multi-role context transitions and disposition persistence. |
| `test_comprehensive_privacy_and_secrets_scanner` | Security | Scans entire repository for real PAN/Aadhaar patterns, PII, and API keys. |

---

## 3. Frontend Build & Quality Checks
* **TypeScript Compilation**: `npm run build` (`tsc -b && vite build`) must exit with status `0` and zero diagnostics.
* **Responsive Layouts**: Workstation split-screen responsive collapse down to tablet/desktop breakpoints.
* **Accessibility**: Keyboard navigable disposition modals and WCAG AA contrast ratios.

