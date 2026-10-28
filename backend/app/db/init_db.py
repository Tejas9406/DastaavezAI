from datetime import datetime, date
from sqlalchemy.orm import Session
from backend.app.db.database import engine, SessionLocal, Base
from backend.app.db.models import Rule, RuleVersion, AuditEvent
from backend.app.services.audit_chain import canonicalize_json, compute_payload_hash, compute_entry_hash, GENESIS_PREV_HASH


def init_database():
    """Creates database schema and seeds initial rules and genesis block."""
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    try:
        # 1. Seed Genesis Block in Audit Chain if empty
        existing_event = db.query(AuditEvent).first()
        if existing_event is None:
            now = datetime.utcnow()
            timestamp_iso = now.isoformat()
            genesis_payload = {
                "message": "Dastaavez AI cryptographic audit chain genesis block initialized.",
                "system_version": "3.1.0",
                "environment": "local_first",
                "timestamp": timestamp_iso,
            }
            canonical_payload = canonicalize_json(genesis_payload)
            payload_hash = compute_payload_hash(canonical_payload)
            entry_hash = compute_entry_hash(
                sequence_index=1,
                timestamp_iso=timestamp_iso,
                actor_name="System Genesis",
                action="CHAIN_INITIALIZATION",
                payload_hash=payload_hash,
                previous_entry_hash=GENESIS_PREV_HASH,
            )

            genesis_block = AuditEvent(
                sequence_index=1,
                timestamp=now,
                actor_name="System Genesis",
                actor_role="system",
                action="CHAIN_INITIALIZATION",
                application_id=None,
                payload_json=canonical_payload,
                payload_hash=payload_hash,
                previous_entry_hash=GENESIS_PREV_HASH,
                entry_hash=entry_hash,
            )
            db.add(genesis_block)
            db.commit()

        # 2. Seed Regulatory Rules if empty
        if db.query(Rule).count() == 0:
            seed_rules(db)

    finally:
        db.close()


def seed_rules(db: Session):
    rules_data = [
        {
            "rule_code": "DEMO-LAND-01",
            "title": "Minimum Land Requirement for Rural Technical Campus",
            "category": "Land & Infrastructure",
            "registry_status": "DEMO",
            "description": "Requires technical degree institutions in rural zones to possess minimum 4.00 continuous acres of contiguous land.",
            "authority_source": "Illustrative Institutional Benchmark (Derived from AICTE Guidelines)",
            "ast_definition": {
                "severity": "CRITICAL",
                "condition": {
                    "op": "greater_than_or_equal",
                    "field": "land_area_acres",
                    "value": 4.00,
                },
            },
        },
        {
            "rule_code": "DEMO-FIRE-NOC-02",
            "title": "Fire Safety Certificate Academic Window Validity",
            "category": "Safety & Statutory Clearance",
            "registry_status": "DEMO",
            "description": "Verifies that Fire Safety NOC certificate validity extends beyond academic session intake date (2024-06-30).",
            "authority_source": "Illustrative Safety Benchmark",
            "ast_definition": {
                "severity": "CRITICAL",
                "condition": {
                    "op": "date_after",
                    "field": "fire_noc_expiry_date",
                    "value": "2024-06-30",
                },
            },
        },
        {
            "rule_code": "DEMO-FIN-SOLV-01",
            "title": "Minimum Institutional Net Worth & Reserve Asset Concurrence",
            "category": "Financial Solvency",
            "registry_status": "DEMO",
            "description": "Requires applicant sponsoring body to possess verified net worth or audited fixed assets of at least INR 1.50 Crores (15,000,000.0).",
            "authority_source": "Illustrative Financial Benchmark",
            "ast_definition": {
                "severity": "WARNING",
                "condition": {
                    "op": "greater_than_or_equal",
                    "field": "audited_fixed_assets_inr",
                    "value": 15000000.0,
                },
            },
        },
        {
            "rule_code": "AICTE-LAND-01",
            "title": "Statutory Minimum Land Area (Urban / Rural Norms)",
            "category": "Land & Infrastructure",
            "registry_status": "UNVERIFIED",
            "description": "AICTE APH 2024-27 guidelines for technical campus land requirements. Note: APH 2024-27 allows built-up area and FSI allowances in Metro/Urban zones. Unverified against primary gazette text on disk.",
            "authority_source": "AICTE Approval Process Handbook (APH 2024-27 Summary)",
            "ast_definition": {
                "severity": "CRITICAL",
                "condition": {
                    "op": "greater_than_or_equal",
                    "field": "land_area_acres",
                    "value": 2.50,
                },
            },
        },
        {
            "rule_code": "MCA-ENTITY-02",
            "title": "Sponsoring Trust & Registered Entity Name Concurrency",
            "category": "Statutory Governance",
            "registry_status": "UNVERIFIED",
            "description": "Requires legal entity name concurrence across land title and trust deed. Exact legal threshold held as unverified pending primary gazette confirmation.",
            "authority_source": "Companies Act 2013 / AICTE Mandate",
            "ast_definition": {
                "severity": "CRITICAL",
                "condition": {
                    "op": "regex_match",
                    "field": "entity_legal_name",
                    "value": ".+",
                },
            },
        },
    ]

    for r in rules_data:
        rule_obj = Rule(
            rule_code=r["rule_code"],
            title=r["title"],
            category=r["category"],
            registry_status=r["registry_status"],
            description=r["description"],
            authority_source=r["authority_source"],
        )
        db.add(rule_obj)
        db.flush()

        version_obj = RuleVersion(
            rule_id=rule_obj.id,
            version_number="v1.0",
            effective_start_date=date(2024, 4, 1),
            effective_end_date=None,
            is_active=True,
            ast_definition=r["ast_definition"],
        )
        db.add(version_obj)

    db.commit()


if __name__ == "__main__":
    init_database()
    print("Database initialized successfully.")

