import os
import shutil
import hashlib
from pathlib import Path
from sqlalchemy.orm import Session

from backend.app.config import STORAGE_DIR, FIXTURES_DIR
from backend.app.db.database import SessionLocal
from backend.app.db.models import Application, Document, ExtractedClaim, Finding
from backend.app.services.extractor import extract_claims_from_pdf
from backend.app.services.forensics import analyze_pdf_forensics
from backend.app.services.reconciler import reconcile_case_claims
from backend.app.services.audit_chain import append_audit_event
from backend.app.db.models import Rule, RuleVersion


def seed_demo_applications():
    db = SessionLocal()
    try:
        # Check if already seeded
        if db.query(Application).count() > 0:
            return

        print("Seeding demo cases...")

        # Case 1: Clean Case (Pragati Technical Campus)
        clean_app = Application(
            case_number="APP-2026-AICTE-0001",
            institution_name="Pragati Technical Campus",
            application_type="Technical Degree Institution Approval",
            status="SUBMITTED",
            priority="HIGH",
            risk_score=0.0,
        )
        db.add(clean_app)
        db.commit()
        db.refresh(clean_app)

        ingest_fixtures_for_case(db, clean_app, FIXTURES_DIR / "clean_case")

        # Case 2: Inconsistent Case (Vanguard Institute)
        inconsistent_app = Application(
            case_number="APP-2026-AICTE-0002",
            institution_name="Vanguard Institute of Engineering",
            application_type="Technical Degree Institution Approval",
            status="IN_SCRUTINY",
            priority="CRITICAL",
            risk_score=70.0,
        )
        db.add(inconsistent_app)
        db.commit()
        db.refresh(inconsistent_app)

        ingest_fixtures_for_case(db, inconsistent_app, FIXTURES_DIR / "inconsistent_case")

        # Evaluate both cases
        evaluate_seeded_case(db, clean_app)
        evaluate_seeded_case(db, inconsistent_app)

        print("Demo cases seeded and evaluated successfully.")

    finally:
        db.close()


def ingest_fixtures_for_case(db: Session, app: Application, folder_path: Path):
    if not folder_path.exists():
        return

    doc_type_mapping = {
        "01_Land_Deed": "Registered Land Sale Deed",
        "02_Land_Affidavit": "Statutory Land Affidavit",
        "03_Fire_Safety": "Fire Safety Clearance NOC",
        "04_Audited_Balance_Sheet": "Audited Balance Sheet & Financial Solvency",
    }

    case_storage_dir = STORAGE_DIR / app.id
    case_storage_dir.mkdir(parents=True, exist_ok=True)

    pdf_files = sorted(list(folder_path.glob("*.pdf")))
    for pdf_file in pdf_files:
        with open(pdf_file, "rb") as f:
            contents = f.read()

        sha256_hash = hashlib.sha256(contents).hexdigest()
        dest_path = case_storage_dir / f"{pdf_file.name}.dat"
        shutil.copyfile(pdf_file, dest_path)

        # Determine doc type
        doc_type = "Regulatory Document"
        for prefix, dtype in doc_type_mapping.items():
            if pdf_file.name.startswith(prefix):
                doc_type = dtype
                break

        forensics_res = analyze_pdf_forensics(str(dest_path))
        extraction_res = extract_claims_from_pdf(str(dest_path))

        doc = Document(
            application_id=app.id,
            document_type=doc_type,
            file_name=pdf_file.name,
            file_path=str(dest_path),
            file_size=len(contents),
            sha256_hash=sha256_hash,
            mime_type="application/pdf",
            page_count=extraction_res.get("page_count", 1),
            processing_status=extraction_res.get("status", "PROCESSED"),
            forensic_status=forensics_res.get("status", "NO_SIGNAL_OBSERVED"),
            forensic_details=forensics_res,
        )
        db.add(doc)
        db.flush()

        for c in extraction_res.get("claims", []):
            claim = ExtractedClaim(
                document_id=doc.id,
                application_id=app.id,
                claim_key=c["claim_key"],
                claim_label=c["claim_label"],
                extracted_raw_value=c["extracted_raw_value"],
                normalized_value=c.get("normalized_value"),
                provenance_tier="EXTRACTED_FACT",
                source_page=c.get("source_page", 1),
                source_snippet=c.get("source_snippet", ""),
                bounding_box=c.get("bounding_box"),
                confidence=c.get("confidence", 1.0),
            )
            db.add(claim)

        db.commit()

        append_audit_event(
            db=db,
            actor_name="System Seeder",
            actor_role="system",
            action="FIXTURE_INGESTED",
            payload={
                "case_id": app.id,
                "file_name": doc.file_name,
                "sha256_hash": doc.sha256_hash,
                "claims_count": len(extraction_res.get("claims", [])),
            },
            application_id=app.id,
        )


def evaluate_seeded_case(db: Session, app: Application):
    docs = db.query(Document).filter(Document.application_id == app.id).all()
    claims = db.query(ExtractedClaim).filter(ExtractedClaim.application_id == app.id).all()

    active_versions = (
        db.query(RuleVersion, Rule)
        .join(Rule, Rule.id == RuleVersion.rule_id)
        .filter(RuleVersion.is_active == True)
        .all()
    )

    rules_meta = [
        {
            "version_id": v.id,
            "rule_code": r.rule_code,
            "title": r.title,
            "category": r.category,
            "ast_definition": v.ast_definition,
        }
        for v, r in active_versions
    ]

    claims_data = [
        {
            "id": c.id,
            "document_id": c.document_id,
            "claim_key": c.claim_key,
            "extracted_raw_value": c.extracted_raw_value,
            "normalized_value": c.normalized_value,
            "source_page": c.source_page,
            "source_snippet": c.source_snippet,
        }
        for c in claims
    ]

    docs_meta = [{"id": d.id, "file_name": d.file_name} for d in docs]
    reconciled_findings = reconcile_case_claims(claims_data, rules_meta, docs_meta)

    inconsistencies = 0
    for rf in reconciled_findings:
        if rf["outcome"] == "INCONSISTENCY_DETECTED":
            inconsistencies += 1

        f_obj = Finding(
            application_id=app.id,
            rule_version_id=rf.get("rule_version_id"),
            finding_type=rf["finding_type"],
            severity=rf["severity"],
            outcome=rf["outcome"],
            summary=rf["summary"],
            detailed_reason=rf["detailed_reason"],
            evidence_claim_ids=rf.get("evidence_claim_ids"),
            source_document_name=rf.get("source_document_name"),
            source_page=rf.get("source_page"),
            source_snippet=rf.get("source_snippet"),
        )
        db.add(f_obj)

    app.risk_score = round(min(100.0, inconsistencies * 35.0), 1)
    if inconsistencies > 0:
        app.status = "IN_SCRUTINY"
    else:
        app.status = "SUBMITTED"

    db.commit()


if __name__ == "__main__":
    seed_demo_applications()

