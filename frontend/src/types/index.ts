// Dastaavez AI - Core TypeScript Definitions

export type ApplicationStatus = 'VERIFIED' | 'PENDING' | 'ATTENTION_REQUIRED' | 'REJECTED';
export type PriorityLevel = 'high' | 'medium' | 'low';
export type ComplianceResult = 'PASS' | 'FAIL' | 'REVIEW';
export type DocumentProcessingStatus = 'PROCESSED' | 'PROCESSING' | 'PENDING' | 'NEEDS_VERIFICATION' | 'FAILED';
export type DocumentValidationStatus = 'VALID' | 'WARNING' | 'SUSPICIOUS' | 'UNVERIFIED';
export type ReviewDecisionStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'CORRECTION_REQUESTED';
export type AuditActionType = 'APPLICATION' | 'DOCUMENT' | 'EVALUATION' | 'DECISION' | 'SYSTEM' | 'SECURITY';
export type RuleSeverity = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';

export interface Applicant {
  id: string;
  name: string;
  organizationName: string;
  applicantType: 'individual' | 'organization' | 'institution';
  contactEmail: string;
  contactPhone: string;
  panNumber: string;
  gstNumber?: string;
  registrationNumber?: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
}

export interface Application {
  id: string;
  applicationId: string; // e.g. "APP-2026-0891"
  applicant: Applicant;
  applicationType: 'Vendor Registration' | 'Grant Application' | 'Regulatory Clearance' | 'License Renewal' | 'Identity Verification';
  submissionDate: string; // ISO string
  documentCount: number;
  status: ApplicationStatus;
  complianceScore: number; // 0 - 100
  assignedReviewer: {
    id: string;
    name: string;
    role: string;
  };
  priority: PriorityLevel;
  remarks?: string;
  passedChecksCount: number;
  failedChecksCount: number;
  reviewChecksCount: number;
}

export interface ExtractedField {
  id: string;
  documentId: string;
  fieldKey: string;
  fieldLabel: string;
  extractedValue: string;
  expectedValue?: string;
  confidence: number; // 0.0 - 1.0 (e.g. 0.94)
  sourcePage: number;
  boundingBox?: { x: number; y: number; width: number; height: number };
  status: 'MATCH' | 'MISMATCH' | 'MISSING' | 'MANUAL_CHECK';
  isVerified: boolean;
}

export interface DocumentItem {
  id: string;
  applicationId: string;
  documentType: 'PAN Card' | 'GST Certificate' | 'Certificate of Incorporation' | 'Audited Financial Statement' | 'Identity Proof' | 'Board Resolution' | 'Tax Clearance';
  fileName: string;
  fileSize: number; // bytes
  mimeType: string;
  uploadedAt: string;
  processingStatus: DocumentProcessingStatus;
  validationStatus: DocumentValidationStatus;
  confidenceScore: number; // 0 - 100
  pageCount: number;
  extractedFields: ExtractedField[];
  reviewerDecision: ReviewDecisionStatus;
  reviewerNotes?: string;
  fileUrl?: string;
  hashFingerprint?: string;
}

export interface ComplianceFinding {
  id: string;
  applicationId: string;
  documentId?: string;
  ruleId: string;
  ruleCode: string;
  ruleName: string;
  ruleVersion: string;
  category: 'Identity' | 'Financial' | 'Taxation' | 'Corporate Governance' | 'Statutory Eligibility';
  result: ComplianceResult;
  explanation: string;
  expectedValue?: string;
  extractedValue?: string;
  sourceDocument: string;
  sourcePage?: number;
  evidenceText?: string;
  reviewerDecision: 'PENDING' | 'ACKNOWLEDGED' | 'OVERRIDDEN';
  reviewerComment?: string;
}

export interface RegulatoryRule {
  id: string;
  ruleCode: string;
  name: string;
  category: 'Identity' | 'Financial' | 'Taxation' | 'Corporate Governance' | 'Statutory Eligibility';
  description: string;
  ruleVersion: string;
  effectiveDate: string;
  isActive: boolean;
  severity: RuleSeverity;
  applicability: string;
  isCustom?: boolean;
}

export interface ReviewDecision {
  id: string;
  targetType: 'document' | 'finding' | 'application';
  targetId: string;
  decision: ReviewDecisionStatus;
  reviewerName: string;
  reviewerRole: string;
  timestamp: string;
  remarks: string;
}

export interface AuditEvent {
  id: string;
  timestamp: string;
  actor: {
    name: string;
    role: string;
    avatar?: string;
  };
  action: string;
  actionType: AuditActionType;
  applicationId: string;
  details: string;
  ipAddress?: string;
}

export interface DashboardStatistics {
  totalApplications: number;
  pendingReviews: number;
  verifiedApplications: number;
  attentionRequired: number;
  averageProcessingTimeHours: number;
  overallComplianceRate: number;
  trend: {
    date: string;
    reviewed: number;
    flagged: number;
    verified: number;
  }[];
  categoryDistribution: {
    category: string;
    pass: number;
    fail: number;
    review: number;
  }[];
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  isMock: boolean;
  timestamp: string;
}

export interface UserProfile {
  name: string;
  email: string;
  role: string;
  department: string;
  badgeNumber: string;
  avatarUrl: string;
}

export interface SystemSettings {
  backendUrl: string;
  backendMode: 'mock' | 'connected';
  compactDensity: boolean;
  emailNotifications: boolean;
  auditLoggingEnabled: boolean;
  highPriorityAlerts: boolean;
  confidenceThreshold: number; // e.g. 85
}
