import uuid
from datetime import datetime
from sqlalchemy import (
    Column,
    String,
    Integer,
    Float,
    DateTime,
    Text,
    Boolean,
    ForeignKey,
    JSON,
    Date,
)
from sqlalchemy.orm import relationship
from backend.app.db.database import Base


def generate_uuid() -> str:
    return str(uuid.uuid4())


class Application(Base):
    __tablename__ = "applications"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    case_number = Column(String(64), unique=True, nullable=False, index=True)
    institution_name = Column(String(255), nullable=False)
    application_type = Column(String(64), nullable=False, default="Institutional Approval")
    status = Column(String(32), nullable=False, default="SUBMITTED")  # SUBMITTED, IN_SCRUTINY, APPROVED, DEFICIENCY_NOTICED
    risk_score = Column(Float, nullable=False, default=0.0)
    priority = Column(String(16), nullable=False, default="MEDIUM")
    submitted_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    documents = relationship("Document", back_populates="application", cascade="all, delete-orphan")
    claims = relationship("ExtractedClaim", back_populates="application", cascade="all, delete-orphan")
    findings = relationship("Finding", back_populates="application", cascade="all, delete-orphan")
    decisions = relationship("ReviewDecision", back_populates="application", cascade="all, delete-orphan")


class Document(Base):
    __tablename__ = "documents"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    application_id = Column(String(36), ForeignKey("applications.id"), nullable=False, index=True)
    document_type = Column(String(64), nullable=False)
    file_name = Column(String(255), nullable=False)
    file_path = Column(String(512), nullable=False)
    file_size = Column(Integer, nullable=False)
    sha256_hash = Column(String(64), nullable=False)
    mime_type = Column(String(64), nullable=False)
    page_count = Column(Integer, nullable=False, default=1)
    processing_status = Column(String(32), nullable=False, default="PROCESSED")  # PROCESSED, OCR_UNAVAILABLE, CORRUPT, ENCRYPTED, EMPTY
    forensic_status = Column(String(32), nullable=False, default="NO_SIGNAL_OBSERVED")  # NO_SIGNAL_OBSERVED, SIGNAL_OBSERVED, INCONCLUSIVE
    forensic_details = Column(JSON, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    application = relationship("Application", back_populates="documents")
    claims = relationship("ExtractedClaim", back_populates="document", cascade="all, delete-orphan")


class ExtractedClaim(Base):
    __tablename__ = "extracted_claims"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    document_id = Column(String(36), ForeignKey("documents.id"), nullable=False, index=True)
    application_id = Column(String(36), ForeignKey("applications.id"), nullable=False, index=True)
    claim_key = Column(String(64), nullable=False, index=True)
    claim_label = Column(String(128), nullable=False)
    extracted_raw_value = Column(Text, nullable=False)
    normalized_value = Column(Text, nullable=True)
    provenance_tier = Column(String(32), nullable=False, default="EXTRACTED_FACT")  # EXTRACTED_FACT, NORMALIZED_VALUE, INFERRED_VALUE, REVIEWER_ENTERED
    source_page = Column(Integer, nullable=False, default=1)
    source_snippet = Column(Text, nullable=False)
    bounding_box = Column(JSON, nullable=True)  # {x, y, width, height} or None
    confidence = Column(Float, nullable=False, default=1.0)
    created_at = Column(DateTime, default=datetime.utcnow)

    document = relationship("Document", back_populates="claims")
    application = relationship("Application", back_populates="claims")


class Rule(Base):
    __tablename__ = "rules"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    rule_code = Column(String(64), unique=True, nullable=False, index=True)
    title = Column(String(255), nullable=False)
    category = Column(String(64), nullable=False)
    registry_status = Column(String(32), nullable=False, default="DEMO")  # AUTHORITATIVE, UNVERIFIED, DEMO
    description = Column(Text, nullable=False)
    authority_source = Column(String(255), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    versions = relationship("RuleVersion", back_populates="rule", cascade="all, delete-orphan")


class RuleVersion(Base):
    __tablename__ = "rule_versions"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    rule_id = Column(String(36), ForeignKey("rules.id"), nullable=False, index=True)
    version_number = Column(String(32), nullable=False)
    effective_start_date = Column(Date, nullable=False)
    effective_end_date = Column(Date, nullable=True)
    is_active = Column(Boolean, nullable=False, default=True)
    ast_definition = Column(JSON, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    rule = relationship("Rule", back_populates="versions")
    findings = relationship("Finding", back_populates="rule_version")


class Finding(Base):
    __tablename__ = "findings"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    application_id = Column(String(36), ForeignKey("applications.id"), nullable=False, index=True)
    rule_version_id = Column(String(36), ForeignKey("rule_versions.id"), nullable=True, index=True)
    finding_type = Column(String(32), nullable=False)  # RULE_EVALUATION, CROSS_DOC_DISCREPANCY, FORENSIC_SIGNAL
    severity = Column(String(32), nullable=False, default="WARNING")  # CRITICAL, WARNING, ADVISORY, INFO
    outcome = Column(String(32), nullable=False)  # PASS, INCONSISTENCY_DETECTED, REQUIRES_REVIEW, SIGNAL_OBSERVED
    summary = Column(String(255), nullable=False)
    detailed_reason = Column(Text, nullable=False)
    evidence_claim_ids = Column(JSON, nullable=True)
    source_document_name = Column(String(255), nullable=True)
    source_page = Column(Integer, nullable=True)
    source_snippet = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    application = relationship("Application", back_populates="findings")
    rule_version = relationship("RuleVersion", back_populates="findings")


class ReviewDecision(Base):
    __tablename__ = "review_decisions"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    application_id = Column(String(36), ForeignKey("applications.id"), nullable=False, index=True)
    target_type = Column(String(32), nullable=False)  # APPLICATION, FINDING, DOCUMENT
    target_id = Column(String(36), nullable=False)
    decision = Column(String(32), nullable=False)  # APPROVED, REJECTED, CLARIFICATION_REQUESTED, DISMISSED, CONFIRMED
    reviewer_name = Column(String(128), nullable=False)
    reviewer_role = Column(String(64), nullable=False, default="reviewer")
    justification_notes = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    application = relationship("Application", back_populates="decisions")


class AuditEvent(Base):
    __tablename__ = "audit_events"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    sequence_index = Column(Integer, unique=True, nullable=False, index=True)
    timestamp = Column(DateTime, default=datetime.utcnow, nullable=False)
    actor_name = Column(String(128), nullable=False)
    actor_role = Column(String(64), nullable=False)
    action = Column(String(64), nullable=False)
    application_id = Column(String(36), nullable=True, index=True)
    payload_json = Column(Text, nullable=False)
    payload_hash = Column(String(64), nullable=False)
    previous_entry_hash = Column(String(64), nullable=False)
    entry_hash = Column(String(64), nullable=False)

