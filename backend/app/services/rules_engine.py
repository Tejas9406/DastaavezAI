import re
from typing import Dict, Any, List, Optional, Tuple


def evaluate_condition_node(condition: Dict[str, Any], claims_dict: Dict[str, Any]) -> Tuple[str, str]:
    """
    Evaluates a single AST condition node against normalized claim values.
    Returns (outcome, reason) where outcome is 'PASS', 'FAIL', or 'REVIEW'.
    """
    op = condition.get("op")
    field = condition.get("field")
    expected = condition.get("value")

    # Composite operator: all_of (AND)
    if op == "all_of":
        sub_conditions = condition.get("conditions", [])
        for sub in sub_conditions:
            res, reason = evaluate_condition_node(sub, claims_dict)
            if res != "PASS":
                return res, reason
        return "PASS", "All statutory sub-conditions met."

    # Composite operator: any_of (OR)
    if op == "any_of":
        sub_conditions = condition.get("conditions", [])
        reasons = []
        any_passed = False
        for sub in sub_conditions:
            res, reason = evaluate_condition_node(sub, claims_dict)
            if res == "PASS":
                any_passed = True
                break
            reasons.append(reason)
        if any_passed:
            return "PASS", "At least one qualifying criterion met."
        return "FAIL", f"None of the qualifying criteria were satisfied: {'; '.join(reasons)}"

    # Atomic operations require a field check
    if not field:
        return "REVIEW", "Invalid rule AST: Missing target field in condition definition."

    # Check if field exists in claims_dict
    if field not in claims_dict or claims_dict[field] is None:
        return "REVIEW", f"Statutory claim '{field}' is absent from ingested documents."

    actual = claims_dict[field]

    # Operation 1: equals
    if op == "equals":
        if str(actual).strip().lower() == str(expected).strip().lower():
            return "PASS", f"Claim '{field}' ({actual}) matches required value ({expected})."
        return "FAIL", f"Claim '{field}' ({actual}) does not match expected ({expected})."

    # Operation 2: not_equals
    if op == "not_equals":
        if str(actual).strip().lower() != str(expected).strip().lower():
            return "PASS", f"Claim '{field}' ({actual}) differs as required from ({expected})."
        return "FAIL", f"Claim '{field}' ({actual}) matches prohibited value ({expected})."

    # Operation 3: greater_than_or_equal
    if op == "greater_than_or_equal":
        try:
            actual_num = float(actual)
            expected_num = float(expected)
            if actual_num >= expected_num:
                return "PASS", f"Claim '{field}' ({actual_num}) satisfies minimum threshold ({expected_num})."
            return "FAIL", f"Claim '{field}' ({actual_num}) is below minimum statutory threshold ({expected_num})."
        except (ValueError, TypeError):
            return "REVIEW", f"Claim '{field}' value '{actual}' could not be evaluated as a numeric threshold."

    # Operation 4: less_than_or_equal
    if op == "less_than_or_equal":
        try:
            actual_num = float(actual)
            expected_num = float(expected)
            if actual_num <= expected_num:
                return "PASS", f"Claim '{field}' ({actual_num}) is within maximum ceiling ({expected_num})."
            return "FAIL", f"Claim '{field}' ({actual_num}) exceeds maximum statutory ceiling ({expected_num})."
        except (ValueError, TypeError):
            return "REVIEW", f"Claim '{field}' value '{actual}' could not be evaluated as a numeric ceiling."

    # Operation 5: date_after
    if op == "date_after":
        if str(actual) > str(expected):
            return "PASS", f"Date '{actual}' is valid and after minimum date '{expected}'."
        return "FAIL", f"Date '{actual}' has expired or precedes required date '{expected}'."

    # Operation 6: regex_match
    if op == "regex_match":
        if re.search(str(expected), str(actual)):
            return "PASS", f"Claim '{field}' matches valid statutory pattern."
        return "FAIL", f"Claim '{field}' ('{actual}') does not match expected format."

    return "REVIEW", f"Unrecognized AST operator '{op}'."


def evaluate_rule_ast(ast_definition: Dict[str, Any], claims_dict: Dict[str, Any]) -> Dict[str, Any]:
    """
    Evaluates an entire rule AST against normalized claims.
    Returns:
      {
        "outcome": "PASS" | "INCONSISTENCY_DETECTED" | "REQUIRES_REVIEW",
        "reason": str,
        "severity": str
      }
    """
    severity = ast_definition.get("severity", "WARNING")
    condition = ast_definition.get("condition", {})

    status, reason = evaluate_condition_node(condition, claims_dict)

    if status == "PASS":
        outcome = "PASS"
    elif status == "FAIL":
        outcome = "INCONSISTENCY_DETECTED"
    else:
        outcome = "REQUIRES_REVIEW"

    return {
        "outcome": outcome,
        "reason": reason,
        "severity": severity,
    }

