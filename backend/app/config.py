import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent.parent
STORAGE_DIR = BASE_DIR / "storage" / "documents"
FIXTURES_DIR = BASE_DIR / "fixtures"
DATABASE_URL = os.getenv("DATABASE_URL", f"sqlite:///{BASE_DIR / 'dastaavez.db'}")

# Ensure storage directories exist
STORAGE_DIR.mkdir(parents=True, exist_ok=True)
FIXTURES_DIR.mkdir(parents=True, exist_ok=True)

MAX_UPLOAD_SIZE_BYTES = 15 * 1024 * 1024  # 15 MB
ALLOWED_MIME_TYPES = {
    "application/pdf",
    "image/png",
    "image/jpeg",
}

# Redaction placeholders (Section 3 of MASTER_PROMPT.md)
REDACTED_AADHAAR = "[Aadhaar Redacted]"
REDACTED_GOVT_ID = "[Govt ID Redacted]"
REDACTED_INSTITUTION_PAN = "[Institution PAN Redacted]"

