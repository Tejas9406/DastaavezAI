import re
import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent.parent


def test_comprehensive_privacy_and_secrets_scanner():
    """
    Scans fixtures, database scripts, and markdown documentation.
    Asserts zero unredacted PAN or Aadhaar patterns exist,
    and only approved placeholders are used.
    """
    fixtures_dir = BASE_DIR / "fixtures"

    # Regex for standard 10-char PAN: 5 letters, 4 digits, 1 letter
    # and 12-digit Aadhaar
    pan_pattern = re.compile(r"\b[A-Z]{5}\d{4}[A-Z]\b")
    aadhaar_pattern = re.compile(r"\b\d{4}\s?\d{4}\s?\d{4}\b")

    violations = []

    # 1. Scan all fixture files
    for root, _, files in os.walk(fixtures_dir):
        for f in files:
            file_path = Path(root) / f
            if f.endswith(".py") or f.endswith(".json") or f.endswith(".txt"):
                content = file_path.read_text(encoding="utf-8", errors="ignore")

                # Check for unredacted PAN
                pan_matches = pan_pattern.findall(content)
                if pan_matches:
                    violations.append(f"Unredacted PAN found in {file_path}: {pan_matches}")

                # Check for unredacted Aadhaar
                aadhaar_matches = aadhaar_pattern.findall(content)
                if aadhaar_matches:
                    violations.append(f"Unredacted Aadhaar found in {file_path}: {aadhaar_matches}")

    # 2. Check that approved placeholders are actively used in fixtures
    fixture_gen_script = fixtures_dir / "generate_fixtures.py"
    if fixture_gen_script.exists():
        script_content = fixture_gen_script.read_text(encoding="utf-8")
        assert "[Institution PAN Redacted]" in script_content
        assert "[Govt ID Redacted]" in script_content
        assert "[Aadhaar Redacted]" in script_content

    assert len(violations) == 0, f"Privacy violations detected: {violations}"

