export type ProvenanceTier = 'EXTRACTED_FACT' | 'NORMALIZED_VALUE' | 'INFERRED_VALUE' | 'REVIEWER_ENTERED';
export type FindingOutcome = 'PASS' | 'INCONSISTENCY_DETECTED' | 'REQUIRES_REVIEW' | 'SIGNAL_OBSERVED';
export type SeverityLevel = 'CRITICAL' | 'WARNING' | 'ADVISORY' | 'INFO';
export type RegistryStatus = 'AUTHORITATIVE' | 'UNVERIFIED' | 'DEMO';
export type DemoRole = 'reviewer' | 'auditor' | 'admin' | 'applicant';

export interface ApplicationItem {
  id: string;
  case_number: string;
  institution_name: string;
  application_type: string;
  status: 'SUBMITTED' | 'IN_SCRUTINY' | 'APPROVED' | 'DEFICIENCY_NOTICED' | 'CLARIFICATION_PENDING';
  priority: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  risk_score: number;
  document_count: number;
  findings_count: number;
  inconsistencies_count: number;
  submitted_at: string;
  updated_at?: string;
}

export interface DocumentItem {
  id: string;
  document_type: string;
  file_name: string;
  file_size: number;
  sha256_hash: string;
  page_count: number;
  processing_status: 'PROCESSED' | 'OCR_UNAVAILABLE' | 'CORRUPT' | 'ENCRYPTED' | 'EMPTY';
  forensic_status: 'NO_SIGNAL_OBSERVED' | 'SIGNAL_OBSERVED' | 'INCONCLUSIVE';
  forensic_details?: {
    status: string;
    signals: string[];
    benign_explanations: string[];
    metadata: Record<string, any>;
  };
  created_at: string;
}

export interface ExtractedClaimItem {
  id: string;
  document_id: string;
  claim_key: string;
  claim_label: string;
  extracted_raw_value: string;
  normalized_value?: string;
  provenance_tier: ProvenanceTier;
  source_page: number;
  source_snippet: string;
  bounding_box?: { x: number; y: number; width: number; height: number } | null;
  confidence: number;
}

export interface FindingItem {
  id: string;
  finding_type: 'RULE_EVALUATION' | 'CROSS_DOC_DISCREPANCY' | 'FORENSIC_SIGNAL';
  severity: SeverityLevel;
  outcome: FindingOutcome;
  summary: string;
  detailed_reason: string;
  source_document_name?: string;
  source_page?: number;
  source_snippet?: string;
  evidence_claim_ids?: string[];
}

export interface ReviewDecisionItem {
  id: string;
  target_type: 'APPLICATION' | 'FINDING' | 'DOCUMENT';
  target_id: string;
  decision: 'APPROVED' | 'REJECTED' | 'CLARIFICATION_REQUESTED' | 'DISMISSED' | 'CONFIRMED';
  reviewer_name: string;
  reviewer_role: string;
  justification_notes: string;
  created_at: string;
}

export interface CaseDetail {
  id: string;
  case_number: string;
  institution_name: string;
  application_type: string;
  status: string;
  priority: string;
  risk_score: number;
  submitted_at: string;
  documents: DocumentItem[];
  claims: ExtractedClaimItem[];
  findings: FindingItem[];
  decisions: ReviewDecisionItem[];
}

export interface RegulatoryRuleItem {
  id: string;
  rule_code: string;
  title: string;
  category: string;
  registry_status: RegistryStatus;
  description: string;
  authority_source?: string;
  versions_count: number;
  active_version?: {
    id: string;
    version_number: string;
    effective_start_date: string;
    ast_definition: Record<string, any>;
  };
}

export interface AuditEventItem {
  id: string;
  sequence_index: number;
  timestamp: string;
  actor_name: string;
  actor_role: string;
  action: string;
  application_id?: string;
  payload: string;
  payload_hash: string;
  previous_entry_hash: string;
  entry_hash: string;
}

export interface AuditVerificationResponse {
  status: 'VALID' | 'TAMPERED';
  total_blocks?: number;
  message?: string;
  genesis_hash?: string;
  head_hash?: string;
  tampered_index?: number;
  reason?: string;
}

