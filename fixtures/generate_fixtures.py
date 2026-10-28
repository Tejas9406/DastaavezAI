import os
from pathlib import Path
from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas

BASE_DIR = Path(__file__).resolve().parent
CLEAN_DIR = BASE_DIR / "clean_case"
INCONSISTENT_DIR = BASE_DIR / "inconsistent_case"
EDGE_DIR = BASE_DIR / "edge_cases"

CLEAN_DIR.mkdir(parents=True, exist_ok=True)
INCONSISTENT_DIR.mkdir(parents=True, exist_ok=True)
EDGE_DIR.mkdir(parents=True, exist_ok=True)


def create_pdf(path: Path, title: str, paragraphs: list):
    c = canvas.Canvas(str(path), pagesize=letter)
    width, height = letter

    # Title
    c.setFont("Helvetica-Bold", 14)
    c.drawString(50, height - 50, title)
    c.line(50, height - 55, width - 50, height - 55)

    c.setFont("Helvetica", 10)
    y = height - 85

    for p in paragraphs:
        if y < 80:
            c.showPage()
            c.setFont("Helvetica", 10)
            y = height - 50

        # Wrap text simply
        lines = p.split("\n")
        for line in lines:
            c.drawString(50, y, line)
            y -= 15
        y -= 8

    c.save()


def generate_all_fixtures():
    # -------------------------------------------------------------
    # 1. CLEAN CASE: Pragati Technical Campus (Fully Compliant)
    # -------------------------------------------------------------
    create_pdf(
        CLEAN_DIR / "01_Land_Deed_Pragati.pdf",
        "SCHEDULE A: REGISTERED SALE DEED OF IMMOVABLE PROPERTY",
        [
            "This Indenture of Sale Deed is made and executed at Pune Sub-Registrar Office.",
            "Legal Entity Name: Pragati Technical Campus Society",
            "Category of Institution: Technical Degree Campus",
            "Schedule Property: Survey No. 102/1 and 102/2, Taluka Haveli, District Pune.",
            "Total Land Area: 4.50 Acres (Four Point Five Zero Acres of contiguous land).",
            "The property is free from all encumbrances and owned absolutely.",
            "Permanent Account Number: [Institution PAN Redacted]",
            "Executed and signed on 15th April 2021 by the Authorised Trustee.",
        ]
    )

    create_pdf(
        CLEAN_DIR / "02_Land_Affidavit_Pragati.pdf",
        "STATUTORY LAND AFFIDAVIT FOR REGULATORY SCRUTINY",
        [
            "I, the President of Pragati Technical Campus Society, do hereby solemnly affirm:",
            "1. Name of the Institution: Pragati Technical Campus Society",
            "2. Total Registered Area: 4.50 Acres in physical and continuous possession.",
            "3. The said land is solely dedicated for educational purposes under AICTE guidelines.",
            "4. Government ID record verified: [Govt ID Redacted]",
            "Solemnly affirmed at Pune on 10th May 2024.",
        ]
    )

    create_pdf(
        CLEAN_DIR / "03_Fire_Safety_NOC_Pragati.pdf",
        "DIRECTORATE OF FIRE SERVICES — FIRE SAFETY CLEARANCE NOC",
        [
            "Certificate Reference: FS-PUN-2024-8841",
            "Issued in favor of: Pragati Technical Campus Society",
            "Fire Safety Inspection has confirmed all active hydrant and sprinkler systems.",
            "Fire Safety Certificate Validity Period up to: 31/12/2025",
            "The institution satisfies National Building Code (NBC) Part IV standards.",
        ]
    )

    create_pdf(
        CLEAN_DIR / "04_Audited_Balance_Sheet_Pragati.pdf",
        "INDEPENDENT AUDITOR'S REPORT & BALANCE SHEET EXTRACT",
        [
            "Chartered Accountants Certificate for Financial Solvency.",
            "Entity: Pragati Technical Campus Society",
            "Statement of Fixed Assets as on 31st March 2024:",
            "Total Fixed Assets: Rs. 2.80 Cr",
            "Corpus Fund Balance: INR 1,50,00,000",
            "We certify that the net assets of the institution are solvent and unencumbered.",
        ]
    )

    # -------------------------------------------------------------
    # 2. INCONSISTENT CASE: Vanguard Institute (Seeded Contradictions)
    # -------------------------------------------------------------
    create_pdf(
        INCONSISTENT_DIR / "01_Land_Deed_Vanguard.pdf",
        "SCHEDULE A: REGISTERED SALE DEED OF IMMOVABLE PROPERTY",
        [
            "Registered at District Sub-Registrar Office Nagpur.",
            "Legal Entity Name: Vanguard Educational Trust",
            "Schedule Property: Survey No. 44/2, Wardha Road, Nagpur.",
            "Total Registered Area: 2.50 Acres (Two Point Five Zero Acres).",
            "Permanent Account Number: [Institution PAN Redacted]",
            "Dated: 12th February 2019.",
        ]
    )

    create_pdf(
        INCONSISTENT_DIR / "02_Land_Affidavit_Vanguard.pdf",
        "STATUTORY AFFIDAVIT OF COMPLIANCE",
        [
            "Affidavit submitted to Regulatory Scrutiny Board.",
            "Legal Entity Name: Vanguard Technical Society",  # Contradiction: Society vs Trust!
            "Total Land Area: 4.00 Acres",  # Contradiction: 4.00 vs 2.50 in Deed!
            "Aadhaar placeholder: [Aadhaar Redacted]",
            "Dated: 20th January 2024.",
        ]
    )

    create_pdf(
        INCONSISTENT_DIR / "03_Fire_Safety_NOC_Vanguard.pdf",
        "DIRECTORATE OF FIRE SERVICES — FIRE SAFETY CLEARANCE NOC",
        [
            "Certificate Reference: FS-NAG-2021-102",
            "Issued in favor of: Vanguard Educational Trust",
            "Fire Safety Certificate Validity Period up to: 15/03/2024",  # Expired prior to 2024-06-30!
            "Note: Mandatory periodic hydrant overhaul is pending.",
        ]
    )

    create_pdf(
        INCONSISTENT_DIR / "04_Audited_Balance_Sheet_Vanguard.pdf",
        "AUDITED BALANCE SHEET EXTRACT",
        [
            "Financial statements for Year Ending 31st March 2024.",
            "Entity: Vanguard Educational Trust",
            "Total Fixed Assets: Rs. 85 Lakhs",  # Deficit vs 1.50 Cr!
            "Deficit noticed in reserve fund allocation.",
        ]
    )

    # -------------------------------------------------------------
    # 3. EDGE CASES
    # -------------------------------------------------------------
    # Corrupt PDF
    with open(EDGE_DIR / "corrupt_document.pdf", "wb") as f:
        f.write(b"NOT_A_VALID_PDF_STREAM_1234567890")

    # Empty 0-byte file
    with open(EDGE_DIR / "empty_document.pdf", "wb") as f:
        pass


if __name__ == "__main__":
    generate_all_fixtures()
    print("All fixtures generated successfully.")

