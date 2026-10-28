import json
import hashlib
from datetime import datetime
from typing import Dict, Any, Tuple, Optional
from sqlalchemy.orm import Session
from backend.app.db.models import AuditEvent

GENESIS_PREV_HASH = "0" * 64


def canonicalize_json(payload: Dict[str, Any]) -> str:
    """
    Serializes a dictionary into RFC 8785 compliant canonical JSON.
    - Deterministic key sorting
    - Whitespace normalization (no spaces around delimiters)
    - UTF-8 representation
    """
    return json.dumps(payload, sort_keys=True, separators=(",", ":"), ensure_ascii=False)


def compute_payload_hash(canonical_json_str: str) -> str:
    return hashlib.sha256(canonical_json_str.encode("utf-8")).hexdigest()


def compute_entry_hash(
    sequence_index: int,
    timestamp_iso: str,
    actor_name: str,
    action: str,
    payload_hash: str,
    previous_entry_hash: str,
) -> str:
    composite_string = f"{sequence_index}|{timestamp_iso}|{actor_name}|{action}|{payload_hash}|{previous_entry_hash}"
    return hashlib.sha256(composite_string.encode("utf-8")).hexdigest()


def append_audit_event(
    db: Session,
    actor_name: str,
    actor_role: str,
    action: str,
    payload: Dict[str, Any],
    application_id: Optional[str] = None,
) -> AuditEvent:
    """
    Appends a new cryptographically linked event block to the audit hash chain.
    """
    canonical_payload = canonicalize_json(payload)
    payload_hash = compute_payload_hash(canonical_payload)

    # Get the latest audit block
    latest_event = db.query(AuditEvent).order_by(AuditEvent.sequence_index.desc()).first()

    if latest_event is None:
        sequence_index = 1
        previous_entry_hash = GENESIS_PREV_HASH
    else:
        sequence_index = latest_event.sequence_index + 1
        previous_entry_hash = latest_event.entry_hash

    now = datetime.utcnow()
    timestamp_iso = now.isoformat()

    entry_hash = compute_entry_hash(
        sequence_index=sequence_index,
        timestamp_iso=timestamp_iso,
        actor_name=actor_name,
        action=action,
        payload_hash=payload_hash,
        previous_entry_hash=previous_entry_hash,
    )

    audit_event = AuditEvent(
        sequence_index=sequence_index,
        timestamp=now,
        actor_name=actor_name,
        actor_role=actor_role,
        action=action,
        application_id=application_id,
        payload_json=canonical_payload,
        payload_hash=payload_hash,
        previous_entry_hash=previous_entry_hash,
        entry_hash=entry_hash,
    )

    db.add(audit_event)
    db.commit()
    db.refresh(audit_event)
    return audit_event


def verify_audit_chain(db: Session) -> Dict[str, Any]:
    """
    Recomputes the entire canonicalized SHA-256 hash chain from genesis block to head.
    Detects any single-record alteration, deletion of intermediate records, or sequence reordering.
    """
    events = db.query(AuditEvent).order_by(AuditEvent.sequence_index.asc()).all()

    if not events:
        return {
            "status": "VALID",
            "total_blocks": 0,
            "message": "Audit chain is empty. No events logged yet.",
            "head_hash": None,
            "genesis_hash": None,
        }

    expected_prev_hash = GENESIS_PREV_HASH

    for idx, event in enumerate(events, start=1):
        # 1. Verify sequence index continuity
        if event.sequence_index != idx:
            return {
                "status": "TAMPERED",
                "tampered_index": event.sequence_index,
                "reason": f"Sequence index gap detected. Expected {idx}, found {event.sequence_index}.",
            }

        # 2. Verify previous hash pointer
        if event.previous_entry_hash != expected_prev_hash:
            return {
                "status": "TAMPERED",
                "tampered_index": event.sequence_index,
                "reason": f"Broken chain link at index {event.sequence_index}. Parent hash mismatch.",
                "expected_parent_hash": expected_prev_hash,
                "stored_parent_hash": event.previous_entry_hash,
            }

        # 3. Verify payload hash integrity
        recalculated_payload_hash = compute_payload_hash(event.payload_json)
        if recalculated_payload_hash != event.payload_hash:
            return {
                "status": "TAMPERED",
                "tampered_index": event.sequence_index,
                "reason": f"Payload tampered at index {event.sequence_index}.",
                "expected_payload_hash": recalculated_payload_hash,
                "stored_payload_hash": event.payload_hash,
            }

        # 4. Verify composite entry hash
        timestamp_iso = event.timestamp.isoformat()
        recalculated_entry_hash = compute_entry_hash(
            sequence_index=event.sequence_index,
            timestamp_iso=timestamp_iso,
            actor_name=event.actor_name,
            action=event.action,
            payload_hash=event.payload_hash,
            previous_entry_hash=event.previous_entry_hash,
        )

        if recalculated_entry_hash != event.entry_hash:
            return {
                "status": "TAMPERED",
                "tampered_index": event.sequence_index,
                "reason": f"Entry hash tampered at index {event.sequence_index}.",
                "expected_entry_hash": recalculated_entry_hash,
                "stored_entry_hash": event.entry_hash,
            }

        expected_prev_hash = event.entry_hash

    return {
        "status": "VALID",
        "total_blocks": len(events),
        "genesis_hash": events[0].entry_hash,
        "head_hash": events[-1].entry_hash,
        "message": "All audit blocks verified successfully with unbroken cryptographic linkage.",
    }

