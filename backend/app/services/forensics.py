import os
from typing import Dict, Any, List
from pypdf import PdfReader


def analyze_pdf_forensics(file_path: str) -> Dict[str, Any]:
    """
    Performs decoupled PDF container forensic analysis.
    Inspects trailer dictionaries, revision streams (/Prev), metadata timestamps,
    and software producer signatures.

    Returns advisory signals with recognized benign explanations.
    Never infers physical forgery or issues accusations of fraud.
    """
    if not os.path.exists(file_path):
        return {
            "status": "INCONCLUSIVE",
            "signals": ["File not accessible on disk"],
            "benign_explanations": ["File path was not found during inspection."],
            "metadata": {},
        }

    signals: List[str] = []
    benign_explanations: List[str] = []
    metadata_summary: Dict[str, Any] = {}

    try:
        reader = PdfReader(file_path)
        meta = reader.metadata or {}

        creation_date = meta.get("/CreationDate", "")
        mod_date = meta.get("/ModDate", "")
        producer = str(meta.get("/Producer", ""))
        creator = str(meta.get("/Creator", ""))

        metadata_summary = {
            "creation_date": str(creation_date),
            "mod_date": str(mod_date),
            "producer": producer,
            "creator": creator,
            "page_count": len(reader.pages),
            "is_encrypted": reader.is_encrypted,
        }

        # Check 1: Incremental updates via /Prev xref count
        # Inspect raw bytes for incremental updates (/Prev in xref tables)
        with open(file_path, "rb") as f:
            raw_bytes = f.read()

        prev_count = raw_bytes.count(b"/Prev ")
        metadata_summary["incremental_revisions_count"] = prev_count

        if prev_count > 0:
            signals.append(f"Multiple revision streams detected ({prev_count} incremental update blocks).")
            benign_explanations.append(
                "Authorized digital signatures (e.g. Adobe Sign / DSC token) append incremental update blocks to legal deeds post-signing."
            )

        # Check 2: Editing software signatures in Producer / Creator
        editing_signatures = ["photoshop", "gimp", "pdfescape", "sejda", "ilovepdf", "canva"]
        matched_editors = [sig for sig in editing_signatures if sig in producer.lower() or sig in creator.lower()]

        if matched_editors:
            signals.append(f"Online or desktop editing software signature detected: {', '.join(matched_editors)}.")
            benign_explanations.append(
                "Document collation utilities or desktop editors are commonly used by legal counsel to merge annexures or reduce PDF file size."
            )

        # Check 3: Timestamp divergence
        if creation_date and mod_date and str(creation_date) != str(mod_date):
            signals.append("Modification date differs from creation date.")
            benign_explanations.append(
                "Scanning bureau or institutional office may have rotated pages, applied an OCR text layer, or compressed the file prior to upload."
            )

        if not creation_date and not producer:
            status = "INCONCLUSIVE"
            signals.append("Document container lacks standard creation metadata or producer headers.")
            benign_explanations.append("Common in direct hardware flatbed scans without digital asset management tags.")
        elif signals:
            status = "SIGNAL_OBSERVED"
        else:
            status = "NO_SIGNAL_OBSERVED"

        return {
            "status": status,
            "signals": signals,
            "benign_explanations": benign_explanations,
            "metadata": metadata_summary,
        }

    except Exception as e:
        return {
            "status": "INCONCLUSIVE",
            "signals": [f"Forensic container analysis encountered parser limitation: {str(e)}"],
            "benign_explanations": ["Non-standard PDF encoding or custom stream compression."],
            "metadata": {},
        }

