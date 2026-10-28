import os
import uuid
import hashlib
from typing import Dict, Any, Optional
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from backend.app.db.database import get_db
from backend.app.db.models import Application, Document, ExtractedClaim
from backend.app.config import STORAGE_DIR, MAX_UPLOAD_SIZE_BYTES, ALLOWED_MIME_TYPES
from backend.app.api.deps import get_demo_user_context
from backend.app.services.extractor import extract_claims_from_pdf
from backend.app.services.forensics import analyze_pdf_forensics
from backend.app.services.audit_chain import append_audit_event

router = APIRouter(tags=["Documents"])


@router.post("/cases/{case_id}/documents/upload")
async def upload_document(
    case_id: str,
    document_type: str = Form(...),
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    context: Dict[str, str] = Depends(get_demo_user_context),
):
    app = db.query(Application).filter(Application.id == case_id).first()
    if not app:
        raise HTTPException(status_code=404, detail="Application dossier not found.")

    # 1. MIME Whitelist Check
    if file.content_type not in ALLOWED_MIME_TYPES:
        raise HTTPException(
            status_code=422,
            detail=f"Unsupported file format '{file.content_type}'. Allowed types: PDF, PNG, JPEG.",
        )

    # 2. Read bytes & check size limit
    contents = await file.read()
    if len(contents) > MAX_UPLOAD_SIZE_BYTES:
        raise HTTPException(
            status_code=413,
            detail=f"File exceeds maximum permissible size of {MAX_UPLOAD_SIZE_BYTES // (1024*1024)} MB.",
        )

    if len(contents) == 0:
        raise HTTPException(status_code=422, detail="Uploaded file is empty (0 bytes).")

    # 3. Magic Bytes check for PDF (%PDF-)
    if file.filename and file.filename.lower().endswith(".pdf"):
        if not contents.startswith(b"%PDF-"):
            raise HTTPException(
                status_code=422,
                detail="Corrupt document rejected: File extension is PDF but header magic bytes are invalid.",
            )

    # 4. Compute SHA-256 fingerprint
    sha256_hash = hashlib.sha256(contents).hexdigest()

    # 5. Save to private storage with UUID filename
    case_storage_dir = STORAGE_DIR / case_id
    case_storage_dir.mkdir(parents=True, exist_ok=True)

    doc_id = str(uuid.uuid4())
    stored_filename = f"{doc_id}.dat"
    file_path = case_storage_dir / stored_filename

    with open(file_path, "wb") as f:
        f.write(contents)

    # 6. Run Forensic Container Analysis
    forensic_res = analyze_pdf_forensics(str(file_path))

    # 7. Run Text & Claim Extraction
    extraction_res = extract_claims_from_pdf(str(file_path))

    doc = Document(
        id=doc_id,
        application_id=case_id,
        document_type=document_type.strip(),
        file_name=file.filename or "uploaded_document.pdf",
        file_path=str(file_path),
        file_size=len(contents),
        sha256_hash=sha256_hash,
        mime_type=file.content_type,
        page_count=extraction_res.get("page_count", 1),
        processing_status=extraction_res.get("status", "PROCESSED"),
        forensic_status=forensic_res.get("status", "NO_SIGNAL_OBSERVED"),
        forensic_details=forensic_res,
    )
    db.add(doc)
    db.flush()

    # Save extracted claims
    for c in extraction_res.get("claims", []):
        claim_obj = ExtractedClaim(
            document_id=doc.id,
            application_id=case_id,
            claim_key=c["claim_key"],
            claim_label=c["claim_label"],
            extracted_raw_value=c["extracted_raw_value"],
            normalized_value=c.get("normalized_value"),
            provenance_tier=c.get("provenance_tier", "EXTRACTED_FACT"),
            source_page=c.get("source_page", 1),
            source_snippet=c.get("source_snippet", ""),
            bounding_box=c.get("bounding_box"),
            confidence=c.get("confidence", 1.0),
        )
        db.add(claim_obj)

    db.commit()

    # Append Ingestion Event to Audit Chain
    append_audit_event(
        db=db,
        actor_name=context["name"],
        actor_role=context["role"],
        action="DOCUMENT_INGESTED",
        payload={
            "document_id": doc.id,
            "file_name": doc.file_name,
            "document_type": doc.document_type,
            "sha256_hash": doc.sha256_hash,
            "processing_status": doc.processing_status,
            "claims_extracted": len(extraction_res.get("claims", [])),
        },
        application_id=case_id,
    )

    return {
        "id": doc.id,
        "file_name": doc.file_name,
        "document_type": doc.document_type,
        "sha256_hash": doc.sha256_hash,
        "processing_status": doc.processing_status,
        "page_count": doc.page_count,
        "claims_extracted_count": len(extraction_res.get("claims", [])),
    }


@router.get("/documents/{doc_id}/download")
def download_document(doc_id: str, db: Session = Depends(get_db)):
    doc = db.query(Document).filter(Document.id == doc_id).first()
    if not doc or not os.path.exists(doc.file_path):
        raise HTTPException(status_code=404, detail="Document not found on storage disk.")

    return FileResponse(
        path=doc.file_path,
        filename=doc.file_name,
        media_type=doc.mime_type,
    )


@router.get("/documents/{doc_id}/text")
def get_document_text(doc_id: str, db: Session = Depends(get_db)):
    doc = db.query(Document).filter(Document.id == doc_id).first()
    if not doc or not os.path.exists(doc.file_path):
        raise HTTPException(status_code=404, detail="Document not found on storage disk.")

    extraction_res = extract_claims_from_pdf(doc.file_path)
    return {
        "id": doc.id,
        "file_name": doc.file_name,
        "page_count": doc.page_count,
        "processing_status": doc.processing_status,
        "pages": extraction_res.get("pages", []),
    }

