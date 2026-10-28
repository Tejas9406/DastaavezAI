# Dastaavez AI — Design System & UI Specification

> **SIH 2026 · Challenge Label SIH26261**  
> **Theme**: Government-Grade Light Institutional Workbench (Refined, Accessible, Local-First)  
> **Status**: Verified Specification

---

## 1. Aesthetic Rationale & Anti-Generic Principles

The scrutiny of regulatory and statutory documents (AICTE, UGC, MCA) requires clarity, accessibility, and trustworthy institutional presentation:
* **Refined Light Theme**: Built on clean, high-contrast surfaces (`#FFFFFF`, `#F5F7FA`) designed for daytime administrative and audit usage without ocular fatigue.
* **No neon glows or AI gradient meshes**: Replaced by deep institutional navy (`#174A70`), teal (`#087F6A`), and clear semantic status surfaces.
* **No floating conversational chatbots**: Scrutiny requires side-by-side tabular matrices, synchronized document pages with golden citation highlights, and structured adjudication modals.
* **Plain-Language Precision**: Business-facing headings and actionable findings instead of developer jargon.
* **Offline Bundled Typography**: Primary typography in **Manrope**; **JetBrains Mono** strictly reserved for hashes, IDs, timestamps, and AST definitions. Zero external CDN dependencies.

---

## 2. Color Palette & Design Tokens

### 2.1 Surfaces & Typography
* **Canvas Background**: Institutional Slate-White (`#F5F7FA`)
* **Primary Surface (Cards, Whitepaper Sheets)**: Crisp White (`#FFFFFF`)
* **Secondary Surface (Subtle Panels, Headers)**: Soft Slate (`#F8FAFC`, `#EDF2F7`)
* **Borders & Dividers**: High-Contrast Light Slate (`#DCE4EC`, `#CBD5E1`)
* **Primary Text**: Deep Institutional Slate (`#172B3A`, contrast > 7:1)
* **Secondary Text**: Muted Charcoal (`#4A5D70`, contrast > 4.5:1)
* **Tertiary Text / Captions**: Neutral Muted Slate (`#718294`)
* **Brand Navy**: `#174A70` (Interactive & primary badges)
* **Brand Teal**: `#087F6A` (Status & verified actions)

### 2.2 Semantic Status Palette
* **Verified / Compliant (`PASS`)**: Light Emerald Surface (`#ECFDF5`), Emerald Border (`#A7F3D0`), Deep Emerald Text (`#065F46`)
* **Deficiency / Inconsistency (`DEFECT`)**: Light Rose Surface (`#FEF2F2`), Rose Border (`#FECACA`), Deep Crimson Text (`#991B1B`)
* **Clarification / Pending (`REVIEW`)**: Warm Amber Surface (`#FFFBEB`), Amber Border (`#FDE68A`), Deep Amber Text (`#92400E`)
* **Advisory / Forensic Signal**: Soft Indigo Surface (`#EEF2FF`), Indigo Border (`#C7D2FE`), Deep Indigo Text (`#3730A3`)
* **Unverified Statutory Status**: Sky Surface (`#F0F9FF`), Sky Border (`#BAE6FD`), Deep Sky Text (`#0369A1`)
* **Simulated Demo Notice**: Amber-Cream Surface (`#FFFBEB`), Amber-Gold Border (`#FDE68A`), Dark Amber Text (`#78350F`)

---

## 3. Typography & Local Bundling

* **Primary Interface Text**: **Manrope** (Weights: 400, 500, 600, 700) via `@fontsource/manrope`.
* **Technical Codes & Checksums**: **JetBrains Mono** (Weights: 400, 500, 600) via `@fontsource/jetbrains-mono`.
* **Strict WCAG AA Conformance**: All text and background pairings exceed 4.5:1 contrast ratios.
* **Print Styling (`@media print`)**: Automatically suppresses navigation sidebars and interactive buttons, rendering clean black-and-white formal dossiers suitable for official PDF export and physical archival.

---

## 4. Key Workstation Components

1. **Persistent Left Sidebar Navigation**:
   * Brand header with institutional scale emblem and version pill (`v3.1`).
   * Main modules: Overview Dashboard, Applications Queue, Regulatory Rules, Audit Trail.
   * Active Dossier context section with direct links to Scrutiny Workspace and Official Report.
   * Simulated Demo Role selector with honest prototype disclosure.

2. **Top Statutory Announcement Bar**:
   * Prominently labels prototype demonstration mode and client-side simulated role selection.

3. **Split-Screen Scrutiny Workstation**:
   * **Left 50% Evidence Viewer**: Clean document selector tabs, SHA-256 fingerprint copy badge, physical paper sheet canvas with golden snippet highlight (`#FEF08A`), and pagination controls.
   * **Right 50% Scrutiny Tabs**:
     - **Evidence-to-Decision Matrix**: Plain-language findings with "Jump to Trace" and "Adjudicate" actions.
     - **Cross-Document Reconciliation**: Pairwise concordance matrix across title deeds, affidavits, and financial statements.
     - **Advisory Forensics**: Explains metadata timestamps and producer names as non-conclusive advisory signals with plausible benign contexts.
     - **Dispositions History**: Chronological timeline of officer adjudications.

4. **Human Reviewer Adjudication Modal**:
   * Modal dialog with three explicit determination options: "Request Info", "Approve / Pass", and "Issue Defect".
   * Mandatory scrutiny rationale textarea with validation.
   * Clear statement that determinations are appended to the immutable SHA-256 audit ledger.

5. **Printable Compliance Report**:
   * Clean statutory layout with case reference, document fingerprints, machine findings, human determinations, and authorized officer signature block.
