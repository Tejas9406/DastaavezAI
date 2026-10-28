from pathlib import Path
from backend.app.services.forensics import analyze_pdf_forensics
from backend.app.config import FIXTURES_DIR


def test_forensics_container_analysis():
    pdf_path = FIXTURES_DIR / "clean_case" / "01_Land_Deed_Pragati.pdf"
    res = analyze_pdf_forensics(str(pdf_path))
    assert res["status"] in {"NO_SIGNAL_OBSERVED", "SIGNAL_OBSERVED", "INCONCLUSIVE"}
    assert "signals" in res
    assert "benign_explanations" in res
    assert isinstance(res["benign_explanations"], list)

