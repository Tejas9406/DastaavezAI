from typing import List, Dict, Any, Tuple
from backend.app.services.rules_engine import evaluate_rule_ast
from backend.app.services.normalizer import normalize_entity_name


def reconcile_case_claims(
    claims: List[Dict[str, Any]],
    rules: List[Dict[str, Any]],
    documents_metadata: List[Dict[str, Any]],
) -> List[Dict[str, Any]]:
    """
    Reconciles extracted claims across all documents in a case dossier:
    1. Cross-Document Pairwise Consistency Checks (Entity Names, Land Claims).
    2. Versioned AST Rule Evaluations.
    Returns a unified list of evidence-linked Finding dictionaries.
    """
    findings: List[Dict[str, Any]] = []

    # Map claims by key for rule evaluation and cross-checks
    claims_by_key: Dict[str, List[Dict[str, Any]]] = {}
    doc_name_by_id = {d.get("id"): d.get("file_name", "Unknown Document") for d in documents_metadata}

    for c in claims:
        k = c["claim_key"]
        if k not in claims_by_key:
            claims_by_key[k] = []
        claims_by_key[k].append(c)

    # ---------------------------------------------------------
    # 1. CROSS-DOCUMENT DISCREPANCY: Entity Legal Name
    # ---------------------------------------------------------
    name_claims = claims_by_key.get("entity_legal_name", [])
    if len(name_claims) >= 2:
        base_claim = name_claims[0]
        base_name_norm = base_claim.get("normalized_value", "").strip()

        for other_claim in name_claims[1:]:
            other_name_norm = other_claim.get("normalized_value", "").strip()

            if base_name_norm and other_name_norm and base_name_norm != other_name_norm:
                doc1_name = doc_name_by_id.get(base_claim.get("document_id"), "Doc A")
                doc2_name = doc_name_by_id.get(other_claim.get("document_id"), "Doc B")

                findings.append({
                    "finding_type": "CROSS_DOC_DISCREPANCY",
                    "severity": "CRITICAL",
                    "outcome": "INCONSISTENCY_DETECTED",
                    "summary": "Cross-Document Legal Entity Name Mismatch",
                    "detailed_reason": (
                        f"Discrepancy detected: Entity name in '{doc1_name}' is '{base_claim.get('extracted_raw_value')}' "
                        f"(normalized: '{base_name_norm}'), but '{doc2_name}' records '{other_claim.get('extracted_raw_value')}' "
                        f"(normalized: '{other_name_norm}')."
                    ),
                    "evidence_claim_ids": [base_claim.get("id"), other_claim.get("id")],
                    "source_document_name": doc1_name,
                    "source_page": base_claim.get("source_page", 1),
                    "source_snippet": f"Doc 1: {base_claim.get('source_snippet')} | Doc 2: {other_claim.get('source_snippet')}",
                    "rule_version_id": None,
                })

    # ---------------------------------------------------------
    # 2. CROSS-DOCUMENT DISCREPANCY: Land Area Claims
    # ---------------------------------------------------------
    land_claims = claims_by_key.get("land_area_acres", [])
    if len(land_claims) >= 2:
        deed_claim = land_claims[0]
        other_land_claim = land_claims[1]

        try:
            val1 = float(deed_claim.get("normalized_value", 0))
            val2 = float(other_land_claim.get("normalized_value", 0))

            if abs(val1 - val2) > 0.05:  # Tolerance threshold
                doc1_name = doc_name_by_id.get(deed_claim.get("document_id"), "Deed")
                doc2_name = doc_name_by_id.get(other_land_claim.get("document_id"), "Affidavit")

                findings.append({
                    "finding_type": "CROSS_DOC_DISCREPANCY",
                    "severity": "CRITICAL",
                    "outcome": "INCONSISTENCY_DETECTED",
                    "summary": "Contradictory Land Area Figures Across Documents",
                    "detailed_reason": (
                        f"Land area in '{doc1_name}' is recorded as {val1:.2f} Acres, whereas '{doc2_name}' "
                        f"asserts an area of {val2:.2f} Acres. An unexplained variance of {abs(val1 - val2):.2f} Acres exists."
                    ),
                    "evidence_claim_ids": [deed_claim.get("id"), other_land_claim.get("id")],
                    "source_document_name": doc1_name,
                    "source_page": deed_claim.get("source_page", 1),
                    "source_snippet": f"'{doc1_name}': {deed_claim.get('source_snippet')} vs '{doc2_name}': {other_land_claim.get('source_snippet')}",
                    "rule_version_id": None,
                })
        except (ValueError, TypeError):
            pass

    # ---------------------------------------------------------
    # 3. DETERMINISTIC AST RULE EVALUATION
    # ---------------------------------------------------------
    # Construct normalized claims dictionary for rule engine (taking primary normalized value)
    aggregated_claims: Dict[str, Any] = {}
    claim_provenance: Dict[str, Dict[str, Any]] = {}

    for k, clist in claims_by_key.items():
        if clist:
            primary_claim = clist[0]
            aggregated_claims[k] = primary_claim.get("normalized_value")
            claim_provenance[k] = primary_claim

    for rule_meta in rules:
        rule_version_id = rule_meta.get("version_id")
        rule_code = rule_meta.get("rule_code")
        title = rule_meta.get("title")
        ast_def = rule_meta.get("ast_definition", {})

        eval_result = evaluate_rule_ast(ast_def, aggregated_claims)
        outcome = eval_result["outcome"]
        reason = eval_result["reason"]
        severity = eval_result["severity"]

        target_field = ast_def.get("condition", {}).get("field")
        prov = claim_provenance.get(target_field, {})
        doc_id = prov.get("document_id")
        doc_name = doc_name_by_id.get(doc_id, "Uploaded Dossier")

        findings.append({
            "finding_type": "RULE_EVALUATION",
            "severity": severity,
            "outcome": outcome,
            "summary": f"{rule_code}: {title}",
            "detailed_reason": reason,
            "evidence_claim_ids": [prov.get("id")] if prov.get("id") else [],
            "source_document_name": doc_name,
            "source_page": prov.get("source_page", 1),
            "source_snippet": prov.get("source_snippet", f"Evaluated against field: {target_field}"),
            "rule_version_id": rule_version_id,
        })

    return findings

