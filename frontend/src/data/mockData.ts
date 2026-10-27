// Dastaavez AI - Typed Demonstration Data Layer
// Explicitly structured for technical judging and FastAPI backend compatibility

import {
  Application,
  DocumentItem,
  ComplianceFinding,
  RegulatoryRule,
  AuditEvent,
  DashboardStatistics,
  UserProfile,
  SystemSettings
} from '../types';

export const initialUserProfile: UserProfile = {
  name: 'Dr. Rajesh Varma',
  email: 'rajesh.varma@dastaavez.gov.in',
  role: 'Senior Compliance Reviewer',
  department: 'Directorate of Regulatory Verification',
  badgeNumber: 'REV-IND-2026-4402',
  avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
};

export const defaultSettings: SystemSettings = {
  backendUrl: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000',
  backendMode: 'mock',
  compactDensity: false,
  emailNotifications: true,
  auditLoggingEnabled: true,
  highPriorityAlerts: true,
  confidenceThreshold: 85
};

export const initialRules: RegulatoryRule[] = [
  {
    id: 'rule-001',
    ruleCode: 'REG-ID-101',
    name: 'Statutory PAN Verification & Format Validation',
    category: 'Identity',
    description: 'Requires all commercial entities to furnish a valid 10-character alphanumeric PAN corresponding to the exact legal entity name registered under the MCA.',
    ruleVersion: 'v2.4 (2025 Revised)',
    effectiveDate: '2024-04-01',
    isActive: true,
    severity: 'CRITICAL',
    applicability: 'All Commercial Entities & Sole Proprietorships'
  },
  {
    id: 'rule-002',
    ruleCode: 'REG-TAX-204',
    name: 'GSTIN Active Registration & Tax Filing Concurrence',
    category: 'Taxation',
    description: 'Validates that the provided 15-digit GSTIN matches the state jurisdiction code and reflects active status without tax default or provisional suspension.',
    ruleVersion: 'v3.1 (GST Council 52nd Mandate)',
    effectiveDate: '2023-11-15',
    isActive: true,
    severity: 'CRITICAL',
    applicability: 'Tenders & Grants exceeding INR 20 Lakhs'
  },
  {
    id: 'rule-003',
    ruleCode: 'REG-FIN-305',
    name: 'Audited Net-Worth & Liquidity Solvency Ratio',
    category: 'Financial',
    description: 'Verifies audited financial statement shows positive net worth and quick ratio greater than 1.1x for current fiscal assessment period.',
    ruleVersion: 'v1.8',
    effectiveDate: '2024-01-01',
    isActive: true,
    severity: 'HIGH',
    applicability: 'Public Procurement Class A & Class B Vendors'
  },
  {
    id: 'rule-004',
    ruleCode: 'REG-CORP-402',
    name: 'Board Resolution & Authorized Signatory Conformance',
    category: 'Corporate Governance',
    description: 'Mandates explicit board resolution conferring signing power to the authorized officer, cross-referenced with MCA DIN database records.',
    ruleVersion: 'v2.0',
    effectiveDate: '2023-08-01',
    isActive: true,
    severity: 'HIGH',
    applicability: 'Private Limited & Public Limited Corporations'
  },
  {
    id: 'rule-005',
    ruleCode: 'REG-STAT-501',
    name: 'Environmental & Statutory Safety Compliance Undertaking',
    category: 'Statutory Eligibility',
    description: 'Requires documented clearance certificates from State Pollution Control Board or statutory undertaking of zero effluent discharge.',
    ruleVersion: 'v1.2',
    effectiveDate: '2024-06-15',
    isActive: true,
    severity: 'MEDIUM',
    applicability: 'Manufacturing, Chemical & Clean Energy sectors'
  },
  {
    id: 'rule-006',
    ruleCode: 'REG-TAX-209',
    name: 'Tax Deducted at Source (TDS) Certificate Form 16A Reconciliation',
    category: 'Taxation',
    description: 'Cross-verifies quarterly TDS deposit records with Income Tax Traces portal statements for the previous 4 financial quarters.',
    ruleVersion: 'v2.2',
    effectiveDate: '2024-09-01',
    isActive: true,
    severity: 'MEDIUM',
    applicability: 'Commercial Vendors & Institutional Grantees'
  }
];

export const initialApplications: Application[] = [
  {
    id: 'app-001',
    applicationId: 'APP-2026-0891',
    applicant: {
      id: 'apl-001',
      name: 'Sunil Mathur (Director)',
      organizationName: 'Bharat Renewables Tech Pvt Ltd',
      applicantType: 'organization',
      contactEmail: 'compliance@bharatrenewables.in',
      contactPhone: '+91 98201 54890',
      panNumber: 'AABCB4891Q',
      gstNumber: '27AABCB4891Q1ZP',
      registrationNumber: 'U40106MH2019PTC328401',
      address: 'Plot 44, Electronic Zone, TTC Industrial Area, MIDC Mahape',
      city: 'Navi Mumbai',
      state: 'Maharashtra',
      pincode: '400710'
    },
    applicationType: 'Regulatory Clearance',
    submissionDate: '2026-10-24T14:30:00Z',
    documentCount: 4,
    status: 'ATTENTION_REQUIRED',
    complianceScore: 78,
    assignedReviewer: {
      id: 'rev-01',
      name: 'Dr. Rajesh Varma',
      role: 'Senior Compliance Reviewer'
    },
    priority: 'high',
    remarks: 'Discrepancy found in PAN entity name vs Board Resolution authorized signature.',
    passedChecksCount: 14,
    failedChecksCount: 2,
    reviewChecksCount: 3
  },
  {
    id: 'app-002',
    applicationId: 'APP-2026-0892',
    applicant: {
      id: 'apl-002',
      name: 'Dr. Anita Sengupta (Trustee)',
      organizationName: 'Shanti MedTech Research Foundation',
      applicantType: 'institution',
      contactEmail: 'grants@shantimedtech.org',
      contactPhone: '+91 94331 82740',
      panNumber: 'AAATS9812K',
      gstNumber: '19AAATS9812K1ZA',
      registrationNumber: 'E-3482/WB/2016',
      address: 'Sector V, Salt Lake Electronics Complex',
      city: 'Kolkata',
      state: 'West Bengal',
      pincode: '700091'
    },
    applicationType: 'Grant Application',
    submissionDate: '2026-10-25T09:15:00Z',
    documentCount: 5,
    status: 'VERIFIED',
    complianceScore: 96,
    assignedReviewer: {
      id: 'rev-01',
      name: 'Dr. Rajesh Varma',
      role: 'Senior Compliance Reviewer'
    },
    priority: 'medium',
    remarks: 'All statutory documents and audited financials successfully verified.',
    passedChecksCount: 18,
    failedChecksCount: 0,
    reviewChecksCount: 1
  },
  {
    id: 'app-003',
    applicationId: 'APP-2026-0893',
    applicant: {
      id: 'apl-003',
      name: 'Vikramaditya Rao',
      organizationName: 'Apex Urban Logistics LLP',
      applicantType: 'organization',
      contactEmail: 'operations@apexurbanlogistics.com',
      contactPhone: '+91 97110 33491',
      panNumber: 'AAKFA5521H',
      gstNumber: '07AAKFA5521H1Z9',
      registrationNumber: 'AAG-9921',
      address: 'Spaze iTech Park, Tower B2, Sector 49, Sohna Road',
      city: 'Gurugram',
      state: 'Haryana',
      pincode: '122018'
    },
    applicationType: 'Vendor Registration',
    submissionDate: '2026-10-26T11:00:00Z',
    documentCount: 3,
    status: 'PENDING',
    complianceScore: 82,
    assignedReviewer: {
      id: 'rev-02',
      name: 'Priyanka Sen',
      role: 'Assistant Reviewer'
    },
    priority: 'medium',
    remarks: 'Document OCR parsing completed. Awaiting final human verification of turnover statement.',
    passedChecksCount: 11,
    failedChecksCount: 0,
    reviewChecksCount: 2
  },
  {
    id: 'app-004',
    applicationId: 'APP-2026-0894',
    applicant: {
      id: 'apl-004',
      name: 'Rohan Mehra',
      organizationName: 'Zenith Global Infra Solutions',
      applicantType: 'organization',
      contactEmail: 'tenders@zenithinfra.co.in',
      contactPhone: '+91 99002 44102',
      panNumber: 'AABCZ1092M',
      gstNumber: '29AABCZ1092M1ZX',
      registrationNumber: 'U45200KA2020PTC139820',
      address: 'Outer Ring Road, Bellandur',
      city: 'Bengaluru',
      state: 'Karnataka',
      pincode: '560103'
    },
    applicationType: 'License Renewal',
    submissionDate: '2026-10-26T16:45:00Z',
    documentCount: 4,
    status: 'REJECTED',
    complianceScore: 48,
    assignedReviewer: {
      id: 'rev-01',
      name: 'Dr. Rajesh Varma',
      role: 'Senior Compliance Reviewer'
    },
    priority: 'high',
    remarks: 'Expired GST certification and irreconcilable discrepancy in Net Worth solvency ratio.',
    passedChecksCount: 6,
    failedChecksCount: 5,
    reviewChecksCount: 4
  },
  {
    id: 'app-005',
    applicationId: 'APP-2026-0895',
    applicant: {
      id: 'apl-005',
      name: 'Col. K.S. Rathore (Retd.)',
      organizationName: 'Garuda Advanced Defense Systems Ltd',
      applicantType: 'organization',
      contactEmail: 'liaison@garudadefense.in',
      contactPhone: '+91 98480 12049',
      panNumber: 'AABCG7723P',
      gstNumber: '36AABCG7723P1ZW',
      registrationNumber: 'L29253TG2014PLC092831',
      address: 'Hardware Park, Kattedan, Near RGI Airport',
      city: 'Hyderabad',
      state: 'Telangana',
      pincode: '500077'
    },
    applicationType: 'Regulatory Clearance',
    submissionDate: '2026-10-27T08:20:00Z',
    documentCount: 6,
    status: 'VERIFIED',
    complianceScore: 98,
    assignedReviewer: {
      id: 'rev-01',
      name: 'Dr. Rajesh Varma',
      role: 'Senior Compliance Reviewer'
    },
    priority: 'high',
    remarks: 'Defense ministry security clearance and audited financials thoroughly verified.',
    passedChecksCount: 22,
    failedChecksCount: 0,
    reviewChecksCount: 0
  },
  {
    id: 'app-006',
    applicationId: 'APP-2026-0896',
    applicant: {
      id: 'apl-006',
      name: 'Kavita Chawla',
      organizationName: 'Chawla Agro Exports Pvt Ltd',
      applicantType: 'organization',
      contactEmail: 'export@chawlaagro.com',
      contactPhone: '+91 98140 77218',
      panNumber: 'AABCC4109L',
      gstNumber: '03AABCC4109L1Z2',
      registrationNumber: 'U01111PB2018PTC048291',
      address: 'GT Road, Industrial Focal Point',
      city: 'Ludhiana',
      state: 'Punjab',
      pincode: '141010'
    },
    applicationType: 'Grant Application',
    submissionDate: '2026-10-27T10:10:00Z',
    documentCount: 3,
    status: 'PENDING',
    complianceScore: 88,
    assignedReviewer: {
      id: 'rev-03',
      name: 'Amitabh Sen',
      role: 'Compliance Officer'
    },
    priority: 'low',
    remarks: 'APEDA certificate and Phytosanitary declarations parsed. Under final queue review.',
    passedChecksCount: 12,
    failedChecksCount: 1,
    reviewChecksCount: 1
  }
];

export const initialDocuments: DocumentItem[] = [
  {
    id: 'doc-001-pan',
    applicationId: 'app-001',
    documentType: 'PAN Card',
    fileName: 'Bharat_Renewables_Company_PAN.pdf',
    fileSize: 1420500, // 1.42 MB
    mimeType: 'application/pdf',
    uploadedAt: '2026-10-24T14:32:00Z',
    processingStatus: 'PROCESSED',
    validationStatus: 'VALID',
    confidenceScore: 97,
    pageCount: 1,
    reviewerDecision: 'APPROVED',
    reviewerNotes: 'Official Income Tax Department PAN card verified. Format matches standard corporate pattern.',
    extractedFields: [
      {
        id: 'fld-101',
        documentId: 'doc-001-pan',
        fieldKey: 'pan_number',
        fieldLabel: 'Permanent Account Number (PAN)',
        extractedValue: 'AABCB4891Q',
        expectedValue: 'AABCB4891Q',
        confidence: 0.98,
        sourcePage: 1,
        status: 'MATCH',
        isVerified: true
      },
      {
        id: 'fld-102',
        documentId: 'doc-001-pan',
        fieldKey: 'entity_name',
        fieldLabel: 'Registered Entity Name',
        extractedValue: 'BHARAT RENEWABLES TECH PRIVATE LIMITED',
        expectedValue: 'BHARAT RENEWABLES TECH PVT LTD',
        confidence: 0.96,
        sourcePage: 1,
        status: 'MATCH',
        isVerified: true
      },
      {
        id: 'fld-103',
        documentId: 'doc-001-pan',
        fieldKey: 'date_of_incorporation',
        fieldLabel: 'Date of Incorporation',
        extractedValue: '18/06/2019',
        expectedValue: '18/06/2019',
        confidence: 0.94,
        sourcePage: 1,
        status: 'MATCH',
        isVerified: true
      }
    ]
  },
  {
    id: 'doc-001-gst',
    applicationId: 'app-001',
    documentType: 'GST Certificate',
    fileName: 'GST_Registration_Certificate_Form_REG06.pdf',
    fileSize: 2840100, // 2.84 MB
    mimeType: 'application/pdf',
    uploadedAt: '2026-10-24T14:34:00Z',
    processingStatus: 'PROCESSED',
    validationStatus: 'WARNING',
    confidenceScore: 89,
    pageCount: 3,
    reviewerDecision: 'PENDING',
    reviewerNotes: 'Address listed in Annexure A differs slightly from MIDC corporate premises lease deed.',
    extractedFields: [
      {
        id: 'fld-104',
        documentId: 'doc-001-gst',
        fieldKey: 'gstin',
        fieldLabel: 'GSTIN Registration Number',
        extractedValue: '27AABCB4891Q1ZP',
        expectedValue: '27AABCB4891Q1ZP',
        confidence: 0.99,
        sourcePage: 1,
        status: 'MATCH',
        isVerified: true
      },
      {
        id: 'fld-105',
        documentId: 'doc-001-gst',
        fieldKey: 'gst_status',
        fieldLabel: 'Registration Status',
        extractedValue: 'ACTIVE - Regular',
        expectedValue: 'ACTIVE',
        confidence: 0.95,
        sourcePage: 1,
        status: 'MATCH',
        isVerified: true
      },
      {
        id: 'fld-106',
        documentId: 'doc-001-gst',
        fieldKey: 'principal_place_of_business',
        fieldLabel: 'Principal Place of Business',
        extractedValue: 'Plot 44, Electronic Zone, TTC Ind Area, Mahape, Navi Mumbai 400710',
        expectedValue: 'Plot 44, Electronic Zone, TTC Industrial Area, MIDC Mahape 400710',
        confidence: 0.88,
        sourcePage: 2,
        status: 'MANUAL_CHECK',
        isVerified: false
      }
    ]
  },
  {
    id: 'doc-001-br',
    applicationId: 'app-001',
    documentType: 'Board Resolution',
    fileName: 'Certified_Board_Resolution_Authorized_Signatory.pdf',
    fileSize: 1120000,
    mimeType: 'application/pdf',
    uploadedAt: '2026-10-24T14:36:00Z',
    processingStatus: 'NEEDS_VERIFICATION',
    validationStatus: 'SUSPICIOUS',
    confidenceScore: 72,
    pageCount: 2,
    reviewerDecision: 'CORRECTION_REQUESTED',
    reviewerNotes: 'Resolution mentions authorization to Sunil Mathur, but DIN 08492019 stamp date is truncated.',
    extractedFields: [
      {
        id: 'fld-107',
        documentId: 'doc-001-br',
        fieldKey: 'signatory_name',
        fieldLabel: 'Authorized Representative',
        extractedValue: 'Sunil Mathur',
        expectedValue: 'Sunil Mathur',
        confidence: 0.92,
        sourcePage: 1,
        status: 'MATCH',
        isVerified: true
      },
      {
        id: 'fld-108',
        documentId: 'doc-001-br',
        fieldKey: 'din_number',
        fieldLabel: 'Director Identification Number (DIN)',
        extractedValue: '08492019',
        expectedValue: '08492019',
        confidence: 0.74,
        sourcePage: 1,
        status: 'MANUAL_CHECK',
        isVerified: false
      },
      {
        id: 'fld-109',
        documentId: 'doc-001-br',
        fieldKey: 'resolution_date',
        fieldLabel: 'Board Meeting Date',
        extractedValue: '12/09/2026 (Unclear imprint)',
        expectedValue: 'Valid within 90 days',
        confidence: 0.65,
        sourcePage: 2,
        status: 'MISMATCH',
        isVerified: false
      }
    ]
  },
  {
    id: 'doc-001-fin',
    applicationId: 'app-001',
    documentType: 'Audited Financial Statement',
    fileName: 'Audited_Financial_Statement_FY25_26.pdf',
    fileSize: 4520000,
    mimeType: 'application/pdf',
    uploadedAt: '2026-10-24T14:38:00Z',
    processingStatus: 'PROCESSED',
    validationStatus: 'VALID',
    confidenceScore: 93,
    pageCount: 18,
    reviewerDecision: 'APPROVED',
    reviewerNotes: 'Statutory Auditor report signed with valid UDIN: 26048191BCAK8912.',
    extractedFields: [
      {
        id: 'fld-110',
        documentId: 'doc-001-fin',
        fieldKey: 'annual_turnover',
        fieldLabel: 'Total Revenue from Operations',
        extractedValue: 'INR 14.82 Crores',
        expectedValue: '> INR 5.00 Crores',
        confidence: 0.96,
        sourcePage: 4,
        status: 'MATCH',
        isVerified: true
      },
      {
        id: 'fld-111',
        documentId: 'doc-001-fin',
        fieldKey: 'net_worth',
        fieldLabel: 'Net Worth of the Company',
        extractedValue: 'INR 6.45 Crores',
        expectedValue: '> INR 2.00 Crores',
        confidence: 0.94,
        sourcePage: 6,
        status: 'MATCH',
        isVerified: true
      },
      {
        id: 'fld-112',
        documentId: 'doc-001-fin',
        fieldKey: 'ca_udin',
        fieldLabel: 'Chartered Accountant UDIN',
        extractedValue: '26048191BCAK8912',
        expectedValue: 'Valid 18-character UDIN',
        confidence: 0.98,
        sourcePage: 18,
        status: 'MATCH',
        isVerified: true
      }
    ]
  }
];

export const initialFindings: ComplianceFinding[] = [
  {
    id: 'fnd-001',
    applicationId: 'app-001',
    documentId: 'doc-001-pan',
    ruleId: 'rule-001',
    ruleCode: 'REG-ID-101',
    ruleName: 'Statutory PAN Verification & Format Validation',
    ruleVersion: 'v2.4',
    category: 'Identity',
    result: 'PASS',
    explanation: 'PAN AABCB4891Q successfully extracted and verified against entity name Bharat Renewables Tech Pvt Ltd.',
    expectedValue: 'AABCB4891Q',
    extractedValue: 'AABCB4891Q',
    sourceDocument: 'Bharat_Renewables_Company_PAN.pdf',
    sourcePage: 1,
    evidenceText: 'Extracted text: "PERMANENT ACCOUNT NUMBER: AABCB4891Q | NAME: BHARAT RENEWABLES TECH PRIVATE LIMITED"',
    reviewerDecision: 'ACKNOWLEDGED'
  },
  {
    id: 'fnd-002',
    applicationId: 'app-001',
    documentId: 'doc-001-gst',
    ruleId: 'rule-002',
    ruleCode: 'REG-TAX-204',
    ruleName: 'GSTIN Active Registration & Tax Filing Concurrence',
    ruleVersion: 'v3.1',
    category: 'Taxation',
    result: 'PASS',
    explanation: 'GSTIN 27AABCB4891Q1ZP matches state code 27 (Maharashtra) and verified active registration status.',
    expectedValue: 'Active Status under jurisdiction 27',
    extractedValue: '27AABCB4891Q1ZP (Active - Regular)',
    sourceDocument: 'GST_Registration_Certificate_Form_REG06.pdf',
    sourcePage: 1,
    evidenceText: 'Form GST REG-06 Certificate of Registration. Status: Active. Constitution of Business: Private Limited Company.',
    reviewerDecision: 'ACKNOWLEDGED'
  },
  {
    id: 'fnd-003',
    applicationId: 'app-001',
    documentId: 'doc-001-br',
    ruleId: 'rule-004',
    ruleCode: 'REG-CORP-402',
    ruleName: 'Board Resolution & Authorized Signatory Conformance',
    ruleVersion: 'v2.0',
    category: 'Corporate Governance',
    result: 'FAIL',
    explanation: 'Resolution meeting date seal is degraded and cannot confirm passage within mandated 90 days preceding application submission.',
    expectedValue: 'Resolution date on or after 2026-07-26',
    extractedValue: '12/09/2026 (Unclear imprint with truncated fiscal seal)',
    sourceDocument: 'Certified_Board_Resolution_Authorized_Signatory.pdf',
    sourcePage: 2,
    evidenceText: 'Signatory stamp on Page 2 displays smudged corporate rubber stamp obscuring meeting date.',
    reviewerDecision: 'PENDING',
    reviewerComment: 'Requested applicant to resubmit scanned high-resolution certified extract signed by Company Secretary.'
  },
  {
    id: 'fnd-004',
    applicationId: 'app-001',
    documentId: 'doc-001-gst',
    ruleId: 'rule-005',
    ruleCode: 'REG-STAT-501',
    ruleName: 'Premises Address Concurrence with Municipal Property Records',
    ruleVersion: 'v1.2',
    category: 'Statutory Eligibility',
    result: 'REVIEW',
    explanation: 'Minor textual variation between registered GST address ("Mahape") and official lease deed ("TTC Industrial Area, MIDC Mahape"). Requires human sanity approval.',
    expectedValue: 'Exact match with MIDC Allotment Deed',
    extractedValue: 'Plot 44, Electronic Zone, TTC Ind Area, Mahape, Navi Mumbai 400710',
    sourceDocument: 'GST_Registration_Certificate_Form_REG06.pdf',
    sourcePage: 2,
    evidenceText: 'Annexure A: Details of Additional Places of Business. Address line 1 indicates Mahape zone.',
    reviewerDecision: 'PENDING'
  },
  {
    id: 'fnd-005',
    applicationId: 'app-001',
    documentId: 'doc-001-fin',
    ruleId: 'rule-003',
    ruleCode: 'REG-FIN-305',
    ruleName: 'Audited Net-Worth & Liquidity Solvency Ratio',
    ruleVersion: 'v1.8',
    category: 'Financial',
    result: 'PASS',
    explanation: 'Net worth of INR 6.45 Crores satisfies minimum Class B threshold of INR 2.00 Crores with current liquidity ratio of 1.48x.',
    expectedValue: 'Net Worth >= INR 2.00 Cr, Ratio >= 1.1x',
    extractedValue: 'Net Worth: INR 6.45 Cr, Ratio: 1.48x',
    sourceDocument: 'Audited_Financial_Statement_FY25_26.pdf',
    sourcePage: 6,
    evidenceText: 'Independent Auditor Report Note 24: Capital Reserve and Net Tangible Assets.',
    reviewerDecision: 'ACKNOWLEDGED'
  }
];

export const initialAuditEvents: AuditEvent[] = [
  {
    id: 'aud-001',
    timestamp: '2026-10-27T10:45:12Z',
    actor: {
      name: 'Dr. Rajesh Varma',
      role: 'Senior Compliance Reviewer'
    },
    action: 'Decision Recorded: Correction Requested',
    actionType: 'DECISION',
    applicationId: 'APP-2026-0891',
    details: 'Flagged Board Resolution (doc-001-br) for illegible seal on Page 2 and requested certified CS copy from applicant.',
    ipAddress: '10.14.82.119'
  },
  {
    id: 'aud-002',
    timestamp: '2026-10-27T09:12:30Z',
    actor: {
      name: 'Automated Evaluation Engine',
      role: 'System AI Worker (Mock)'
    },
    action: 'Compliance Verification Completed',
    actionType: 'EVALUATION',
    applicationId: 'APP-2026-0891',
    details: 'Executed 19 rule checks against extracted fields. 14 Passed, 2 Failed, 3 Marked for Review. Compliance Score: 78%.',
    ipAddress: '127.0.0.1'
  },
  {
    id: 'aud-003',
    timestamp: '2026-10-26T14:38:00Z',
    actor: {
      name: 'Applicant Portal (External)',
      role: 'Applicant'
    },
    action: 'Document Package Uploaded',
    actionType: 'DOCUMENT',
    applicationId: 'APP-2026-0891',
    details: 'Uploaded 4 documents: Company PAN, GST REG-06, Board Resolution, Audited Financial Statements.',
    ipAddress: '14.139.60.2'
  },
  {
    id: 'aud-004',
    timestamp: '2026-10-26T14:30:00Z',
    actor: {
      name: 'Applicant Portal (External)',
      role: 'Applicant'
    },
    action: 'Application Created',
    actionType: 'APPLICATION',
    applicationId: 'APP-2026-0891',
    details: 'New Regulatory Clearance application registered by Bharat Renewables Tech Pvt Ltd.',
    ipAddress: '14.139.60.2'
  },
  {
    id: 'aud-005',
    timestamp: '2026-10-26T11:20:00Z',
    actor: {
      name: 'Dr. Rajesh Varma',
      role: 'Senior Compliance Reviewer'
    },
    action: 'Application Approved: Verified',
    actionType: 'DECISION',
    applicationId: 'APP-2026-0892',
    details: 'Issued formal verification sign-off for Shanti MedTech Research Foundation grant portfolio.',
    ipAddress: '10.14.82.119'
  },
  {
    id: 'aud-006',
    timestamp: '2026-10-25T16:15:22Z',
    actor: {
      name: 'Dr. Rajesh Varma',
      role: 'Senior Compliance Reviewer'
    },
    action: 'Application Rejected',
    actionType: 'DECISION',
    applicationId: 'APP-2026-0894',
    details: 'Rejected License Renewal for Zenith Global Infra Solutions due to expired GST registration and negative solvency ratio.',
    ipAddress: '10.14.82.119'
  }
];

export const initialDashboardStats: DashboardStatistics = {
  totalApplications: 148,
  pendingReviews: 32,
  verifiedApplications: 98,
  attentionRequired: 18,
  averageProcessingTimeHours: 4.2,
  overallComplianceRate: 84.6,
  trend: [
    { date: '21 Oct', reviewed: 18, flagged: 3, verified: 15 },
    { date: '22 Oct', reviewed: 24, flagged: 4, verified: 20 },
    { date: '23 Oct', reviewed: 22, flagged: 2, verified: 20 },
    { date: '24 Oct', reviewed: 28, flagged: 5, verified: 23 },
    { date: '25 Oct', reviewed: 31, flagged: 6, verified: 25 },
    { date: '26 Oct', reviewed: 35, flagged: 4, verified: 31 },
    { date: '27 Oct', reviewed: 26, flagged: 3, verified: 23 }
  ],
  categoryDistribution: [
    { category: 'Identity & PAN', pass: 88, fail: 4, review: 8 },
    { category: 'GST & Taxation', pass: 76, fail: 9, review: 15 },
    { category: 'Financial Solvency', pass: 64, fail: 12, review: 24 },
    { category: 'Corporate Governance', pass: 82, fail: 6, review: 12 },
    { category: 'Statutory Clearance', pass: 91, fail: 2, review: 7 }
  ]
};
