import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from backend.app.db.database import Base
from backend.app.db.models import AuditEvent
from backend.app.services.audit_chain import append_audit_event, verify_audit_chain


@pytest.fixture
def in_memory_db():
    engine = create_engine("sqlite:///:memory:")
    Base.metadata.create_all(bind=engine)
    Session = sessionmaker(bind=engine)
    db = Session()
    yield db
    db.close()


def test_audit_hash_chain_valid(in_memory_db):
    db = in_memory_db

    # Append 3 valid events
    append_audit_event(db, "Reviewer A", "reviewer", "CASE_OPENED", {"case": "001"})
    append_audit_event(db, "Reviewer A", "reviewer", "DOC_INGESTED", {"doc": "land_deed.pdf"})
    append_audit_event(db, "Reviewer B", "reviewer", "DISPOSITION_RECORDED", {"decision": "APPROVED"})

    res = verify_audit_chain(db)
    assert res["status"] == "VALID"
    assert res["total_blocks"] == 3
    assert res["head_hash"] is not None


def test_audit_hash_chain_detects_payload_tampering(in_memory_db):
    db = in_memory_db

    append_audit_event(db, "Reviewer A", "reviewer", "DOC_INGESTED", {"doc": "land_deed.pdf"})
    append_audit_event(db, "Reviewer B", "reviewer", "DISPOSITION_RECORDED", {"decision": "APPROVED"})

    # Tamper with payload of first block directly in SQL
    first_event = db.query(AuditEvent).filter(AuditEvent.sequence_index == 1).first()
    first_event.payload_json = '{"doc":"altered_forged.pdf"}'
    db.commit()

    res = verify_audit_chain(db)
    assert res["status"] == "TAMPERED"
    assert res["tampered_index"] == 1
    assert "Payload tampered" in res["reason"]


def test_audit_hash_chain_detects_deletion(in_memory_db):
    db = in_memory_db

    append_audit_event(db, "Reviewer A", "reviewer", "EVENT_1", {"data": 1})
    append_audit_event(db, "Reviewer A", "reviewer", "EVENT_2", {"data": 2})
    append_audit_event(db, "Reviewer A", "reviewer", "EVENT_3", {"data": 3})

    # Delete middle event (index 2)
    db.query(AuditEvent).filter(AuditEvent.sequence_index == 2).delete()
    db.commit()

    res = verify_audit_chain(db)
    assert res["status"] == "TAMPERED"
    assert res["tampered_index"] == 3
    assert "Sequence index gap" in res["reason"] or "Broken chain link" in res["reason"]

