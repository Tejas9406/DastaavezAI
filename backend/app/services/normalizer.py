import re
from datetime import datetime
from typing import Optional


def normalize_date(raw_date_str: str) -> Optional[str]:
    """
    Normalizes varied Indian legal document date representations into ISO-8601 YYYY-MM-DD.
    Examples:
      - 01/04/2024 -> 2024-04-01
      - 15-11-2023 -> 2023-11-15
      - 2024-04-01 -> 2024-04-01
      - 1st April 2024 -> 2024-04-01
      - April 1, 2024 -> 2024-04-01
    """
    if not raw_date_str:
        return None

    cleaned = raw_date_str.strip()
    # Strip ordinal suffixes (1st, 2nd, 3rd, 4th)
    cleaned = re.sub(r"(\d+)(st|nd|rd|th)", r"\1", cleaned)

    formats = [
        "%d/%m/%Y",
        "%d-%m-%Y",
        "%Y-%m-%d",
        "%d.%m.%Y",
        "%d %B %Y",
        "%d %b %Y",
        "%B %d, %Y",
        "%b %d, %Y",
        "%B %d %Y",
        "%b %d %Y",
    ]

    for fmt in formats:
        try:
            dt = datetime.strptime(cleaned, fmt)
            return dt.strftime("%Y-%m-%d")
        except ValueError:
            continue

    return cleaned


def normalize_currency(raw_currency_str: str) -> Optional[float]:
    """
    Parses Indian currency strings (Lakhs, Crores, commas, INR/Rs) into standard float INR.
    Examples:
      - 'Rs. 2.50 Cr' -> 25000000.0
      - '45 Lakhs' -> 4500000.0
      - 'INR 1,50,00,000' -> 15000000.0
      - '₹ 25,00,000.00' -> 2500000.0
    """
    if not raw_currency_str:
        return None

    text = raw_currency_str.strip().replace("₹", "").replace("INR", "").replace("Rs.", "").replace("Rs", "").strip()

    # Match Crores
    cr_match = re.search(r"([\d\.]+)\s*(?:Cr|Crore|Crores)", text, re.IGNORECASE)
    if cr_match:
        try:
            return float(cr_match.group(1)) * 10_000_000.0
        except ValueError:
            pass

    # Match Lakhs
    lakh_match = re.search(r"([\d\.]+)\s*(?:Lakh|Lakhs|Lac|Lacs)", text, re.IGNORECASE)
    if lakh_match:
        try:
            return float(lakh_match.group(1)) * 100_000.0
        except ValueError:
            pass

    # Standard numeric with possible Indian comma notation
    cleaned_num = re.sub(r"[^\d\.]", "", text)
    if cleaned_num:
        try:
            return float(cleaned_num)
        except ValueError:
            pass

    return None


def normalize_land_area_acres(raw_area_str: str) -> Optional[float]:
    """
    Standardizes land measurements into standard decimal Acres.
    Examples:
      - '2.50 Acres' / '2.5 Acres' -> 2.50
      - '4.00 Acre' -> 4.00
      - '1.0 Hectare' -> 2.47105
    """
    if not raw_area_str:
        return None

    text = raw_area_str.strip()

    # Hectares to Acres
    hec_match = re.search(r"([\d\.]+)\s*(?:Hectare|Hectares|Ha)", text, re.IGNORECASE)
    if hec_match:
        try:
            return round(float(hec_match.group(1)) * 2.4710538, 4)
        except ValueError:
            pass

    # Standard Acres
    acre_match = re.search(r"([\d\.]+)\s*(?:Acre|Acres|ac)", text, re.IGNORECASE)
    if acre_match:
        try:
            return float(acre_match.group(1))
        except ValueError:
            pass

    # Numeric fallback
    num_match = re.search(r"([\d\.]+)", text)
    if num_match:
        try:
            return float(num_match.group(1))
        except ValueError:
            pass

    return None


def normalize_entity_name(raw_name: str) -> str:
    """
    Standardizes legal entity names by normalizing casing, whitespace, and statutory suffixes.
    Examples:
      - 'bharat renewables tech pvt ltd' -> 'Bharat Renewables Tech Private Limited'
      - 'Pragati Technical Campus  (Society)' -> 'Pragati Technical Campus Society'
    """
    if not raw_name:
        return ""

    name = re.sub(r"\s+", " ", raw_name.strip())

    # Standardize suffix expansions
    replacements = [
        (r"\b(pvt\.?\s*ltd\.?|private\s*ltd\.?)\b", "Private Limited"),
        (r"\b(ltd\.?)\b", "Limited"),
        (r"\b(soc\.?|soc)\b", "Society"),
        (r"\b(co\.?)\b", "Company"),
        (r"\b(corp\.?)\b", "Corporation"),
    ]

    for pattern, repl in replacements:
        name = re.sub(pattern, repl, name, flags=re.IGNORECASE)

    # Title case words while preserving acronyms
    words = name.split(" ")
    formatted_words = []
    for w in words:
        if w.isupper() and len(w) <= 4:
            formatted_words.append(w)
        else:
            formatted_words.append(w.capitalize())

    return " ".join(formatted_words).strip()

