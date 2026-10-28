# Dastaavez AI — Design System & UI Specification

> **SIH 2026 · Challenge Label SIH26261**  
> **Theme**: Institutional Obsidian (Calm, High-Density Regulatory Workspace)  
> **Status**: Verified Specification

---

## 1. Aesthetic Rationale & Anti-Generic Principles

The scrutiny of legal and statutory documents requires extreme mental focus. Dastaavez AI intentionally rejects the tropes of generic AI demos:
* **No neon glows or AI gradient meshes**: These cause ocular fatigue and undermine institutional trust.
* **No floating conversational chatbots**: Complex cross-document verification requires side-by-side tabular matrices and synchronized document pages, not a tiny chat input box.
* **Information Density**: Maximum legible data density modeled after modern legal workspaces, financial terminals, and judicial review software.

---

## 2. Color Palette & Design Tokens

### 2.1 Surfaces & Typography
* **Canvas Background**: Deep Obsidian (`#0B0F19`)
* **Layer 1 Surface (Cards, Panels)**: Charcoal Slate (`#111827`)
* **Layer 2 Surface (Modals, Dropdowns)**: Midnight Blue-Gray (`#1E293B`)
* **Borders & Dividers**: Subtle Slate (`#334155` / `rgba(255, 255, 255, 0.08)`)
* **Primary Text**: Bright Slate (`#F8FAFC`)
* **Secondary Text**: Muted Silver (`#94A3B8`)
* **Tertiary Text / Captions**: Slate Muted (`#64748B`)

### 2.2 Semantic Status Palette
* **Verified / Compliant (`PASS`)**: Emerald (`#10B981` / Dark BG `rgba(16, 185, 129, 0.12)`)
* **Discrepancy / Inconsistency (`FAIL`)**: Rose (`#F43F5E` / Dark BG `rgba(244, 63, 94, 0.12)`)
* **Review Required / Incomplete (`REVIEW`)**: Amber (`#F59E0B` / Dark BG `rgba(245, 158, 11, 0.12)`)
* **Advisory / Forensic Signal**: Indigo (`#6366F1` / Dark BG `rgba(99, 102, 241, 0.12)`)
* **Unverified Regulatory Status**: Sky Blue (`#0EA5E9`)
* **Simulated Demo Notice**: Warm Orange (`#FB923C`)

---

## 3. Typography & Micro-interactions

* **Heading & Display**: Inter / Geist Sans (Clean, high legibility, neutral)
* **Body**: Inter (Line height 1.5, strict contrast ratio > 4.5:1 meeting WCAG AA)
* **Tabular Numbers & Codes**: JetBrains Mono (Used for dates, PAN, currency amounts, and rule codes)
* **Motion**: Restrained 150ms–200ms ease-out transitions for tab switching and modal displays; zero layout shift.

---

## 4. Key Workstation Components

1. **Split-Screen Reviewer Layout**:
   * Left 50%: Document Viewer displaying the genuine document page with highlighted text snippets.
   * Right 50%: Tabbed Scrutiny Workspace:
     - Tab 1: **Evidence-to-Decision Matrix** (Claims vs. Rules vs. Discrepancies).
     - Tab 2: **Cross-Document Reconciliation Grid** (Pairwise claim comparison).
     - Tab 3: **Advisory Forensic Signals** (PDF container indicators & benign disclosures).
     - Tab 4: **Audit Trail** (Chronological cryptographic event history).
2. **Reviewer Human Disposition Bar**:
   * Fixed at the bottom of the workspace.
   * Buttons: `[Confirm Inconsistency]`, `[Request Information]`, `[Mark Compliant]`.
   * Enforces mandatory rationale before persisting changes.
3. **Simulated Demo Role Header**:
   * Clearly displays in the top navigation:  
     `[SIMULATED DEMO ROLE: Senior Scrutiny Officer | Auditor | Institution Admin] — (Demo Context, Not Production Auth)`

