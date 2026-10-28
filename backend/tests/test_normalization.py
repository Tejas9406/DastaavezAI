import pytest
from backend.app.services.normalizer import (
    normalize_date,
    normalize_currency,
    normalize_land_area_acres,
    normalize_entity_name,
)


def test_normalization_dates():
    assert normalize_date("01/04/2024") == "2024-04-01"
    assert normalize_date("15-11-2023") == "2023-11-15"
    assert normalize_date("2024-04-01") == "2024-04-01"
    assert normalize_date("1st April 2024") == "2024-04-01"
    assert normalize_date("April 1, 2024") == "2024-04-01"
    assert normalize_date("31/12/2025") == "2025-12-31"


def test_normalization_currency():
    assert normalize_currency("Rs. 2.50 Cr") == 25000000.0
    assert normalize_currency("2.50 Crore") == 25000000.0
    assert normalize_currency("45 Lakhs") == 4500000.0
    assert normalize_currency("INR 1,50,00,000") == 15000000.0
    assert normalize_currency("₹ 85,00,000") == 8500000.0
    assert normalize_currency("Rs 85 Lakhs") == 8500000.0


def test_normalization_land_area():
    assert normalize_land_area_acres("2.50 Acres") == 2.50
    assert normalize_land_area_acres("4.00 Acre") == 4.00
    assert normalize_land_area_acres("4.5 Acres") == 4.5
    assert normalize_land_area_acres("1.0 Hectare") == pytest.approx(2.4711, 0.01)


def test_normalization_entity_names():
    assert (
        normalize_entity_name("bharat renewables tech pvt ltd")
        == "Bharat Renewables Tech Private Limited"
    )
    assert (
        normalize_entity_name("pragati technical campus society")
        == "Pragati Technical Campus Society"
    )
    assert (
        normalize_entity_name("vanguard educational trust")
        == "Vanguard Educational Trust"
    )

