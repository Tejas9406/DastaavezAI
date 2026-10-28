import pytest
from backend.app.services.rules_engine import evaluate_rule_ast


def test_ast_rule_evaluation_pass():
    ast_def = {
        "severity": "CRITICAL",
        "condition": {
            "op": "greater_than_or_equal",
            "field": "land_area_acres",
            "value": 4.00,
        },
    }
    claims = {"land_area_acres": "4.50"}
    res = evaluate_rule_ast(ast_def, claims)
    assert res["outcome"] == "PASS"
    assert "satisfies minimum threshold" in res["reason"]


def test_ast_rule_evaluation_fail():
    ast_def = {
        "severity": "CRITICAL",
        "condition": {
            "op": "greater_than_or_equal",
            "field": "land_area_acres",
            "value": 4.00,
        },
    }
    claims = {"land_area_acres": "2.50"}
    res = evaluate_rule_ast(ast_def, claims)
    assert res["outcome"] == "INCONSISTENCY_DETECTED"
    assert "below minimum statutory threshold" in res["reason"]


def test_rule_missing_value_handling():
    ast_def = {
        "severity": "CRITICAL",
        "condition": {
            "op": "greater_than_or_equal",
            "field": "land_area_acres",
            "value": 4.00,
        },
    }
    # Field missing from claims
    claims = {"other_field": "123"}
    res = evaluate_rule_ast(ast_def, claims)
    assert res["outcome"] == "REQUIRES_REVIEW"
    assert "absent from ingested documents" in res["reason"]


def test_ast_date_after_evaluation():
    ast_def = {
        "severity": "WARNING",
        "condition": {
            "op": "date_after",
            "field": "fire_noc_expiry_date",
            "value": "2024-06-30",
        },
    }
    assert evaluate_rule_ast(ast_def, {"fire_noc_expiry_date": "2025-12-31"})["outcome"] == "PASS"
    assert evaluate_rule_ast(ast_def, {"fire_noc_expiry_date": "2024-03-15"})["outcome"] == "INCONSISTENCY_DETECTED"

