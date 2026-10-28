import os
from pathlib import Path
from backend.app.services.extractor import extract_claims_from_pdf
from backend.app.config import FIXTURES_DIR


def test_extraction_clean_pdf():
    pdf_path = FIXTURES_DIR / "clean_case" / "01_Land_Deed_Pragati.pdf"
    assert pdf_path.exists(), "Clean fixture must exist"

    res = extract_claims_from_pdf(str(pdf_path))
    assert res["status"] == "PROCESSED"
    assert res["page_count"] >= 1
    assert len(res["claims"]) > 0

    # Verify claim provenance
    land_claim = next(c for c in res["claims"] if c["claim_key"] == "land_area_acres")
    assert land_claim["source_page"] == 1
    assert "4.50" in land_claim["extracted_raw_value"]
    assert land_claim["provenance_tier"] == "EXTRACTED_FACT"
    assert len(land_claim["source_snippet"]) > 10


def test_extraction_corrupt_pdf():
    corrupt_path = FIXTURES_DIR / "edge_cases" / "corrupt_document.pdf"
    res = extract_claims_from_pdf(str(corrupt_path))
    assert res["status"] == "CORRUPT_DOCUMENT"
    assert "not a valid PDF magic signature" in res["error"]


def test_extraction_empty_pdf():
    empty_path = FIXTURES_DIR / "edge_cases" / "empty_document.pdf"
    res = extract_claims_from_pdf(str(empty_path))
    assert res["status"] in {"CORRUPT_DOCUMENT", "EMPTY_DOCUMENT"}

