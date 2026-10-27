// Dastaavez AI - Central State & Reviewer Context
// Supports real-time state mutations, localStorage persistence, and FastAPI integration

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import {
  Application,
  DocumentItem,
  ComplianceFinding,
  RegulatoryRule,
  AuditEvent,
  DashboardStatistics,
  UserProfile,
  SystemSettings,
  ApplicationStatus,
  ReviewDecisionStatus
} from '../types';

import {
  initialApplications,
  initialDocuments,
  initialFindings,
  initialRules,
  initialAuditEvents,
  initialDashboardStats,
  initialUserProfile,
  defaultSettings
} from '../data/mockData';

import { apiClient } from '../services/api';

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  type: 'alert' | 'info' | 'success';
  linkTo?: string;
}

interface AppContextType {
  // State
  applications: Application[];
  documents: DocumentItem[];
  findings: ComplianceFinding[];
  rules: RegulatoryRule[];
  auditEvents: AuditEvent[];
  stats: DashboardStatistics;
  userProfile: UserProfile;
  settings: SystemSettings;
  notifications: AppNotification[];
  unreadNotificationCount: number;
  backendStatus: { connected: boolean; checking: boolean; message: string };

  // Actions
  addApplication: (appData: Omit<Application, 'id' | 'applicationId' | 'submissionDate' | 'passedChecksCount' | 'failedChecksCount' | 'reviewChecksCount'>) => Application;
  updateApplicationStatus: (id: string, status: ApplicationStatus, remarks?: string) => void;
  uploadDocuments: (applicationId: string, files: File[]) => DocumentItem[];
  updateDocumentDecision: (docId: string, decision: ReviewDecisionStatus, notes?: string) => void;
  updateFindingDecision: (findingId: string, decision: 'PENDING' | 'ACKNOWLEDGED' | 'OVERRIDDEN', comment?: string) => void;
  addRule: (ruleData: Omit<RegulatoryRule, 'id'>) => RegulatoryRule;
  toggleRuleStatus: (ruleId: string) => void;
  updateSettings: (newSettings: Partial<SystemSettings>) => void;
  checkBackendHealth: () => Promise<void>;
  resetToDefaults: () => void;
  markNotificationsAsRead: () => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const LOCAL_STORAGE_PREFIX = 'dastaavez_ai_';

function loadFromStorage<T>(key: string, defaultValue: T): T {
  try {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_PREFIX}${key}`);
    return saved ? JSON.parse(saved) : defaultValue;
  } catch (e) {
    console.error(`Error loading ${key} from storage:`, e);
    return defaultValue;
  }
}

function saveToStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(`${LOCAL_STORAGE_PREFIX}${key}`, JSON.stringify(value));
  } catch (e) {
    console.error(`Error saving ${key} to storage:`, e);
  }
}

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [applications, setApplications] = useState<Application[]>(() =>
    loadFromStorage('applications', initialApplications)
  );

  const [documents, setDocuments] = useState<DocumentItem[]>(() =>
    loadFromStorage('documents', initialDocuments)
  );

  const [findings, setFindings] = useState<ComplianceFinding[]>(() =>
    loadFromStorage('findings', initialFindings)
  );

  const [rules, setRules] = useState<RegulatoryRule[]>(() =>
    loadFromStorage('rules', initialRules)
  );

  const [auditEvents, setAuditEvents] = useState<AuditEvent[]>(() =>
    loadFromStorage('auditEvents', initialAuditEvents)
  );

  const [stats, setStats] = useState<DashboardStatistics>(initialDashboardStats);
  const [userProfile] = useState<UserProfile>(initialUserProfile);
  const [settings, setSettings] = useState<SystemSettings>(() =>
    loadFromStorage('settings', defaultSettings)
  );

  const [searchQuery, setSearchQuery] = useState<string>('');

  const [notifications, setNotifications] = useState<AppNotification[]>([
    {
      id: 'notif-1',
      title: 'Attention Required: Discrepancy Found',
      message: 'Board resolution date seal smudged on APP-2026-0891 (Bharat Renewables).',
      timestamp: '15 mins ago',
      read: false,
      type: 'alert',
      linkTo: '/review?appId=app-001'
    },
    {
      id: 'notif-2',
      title: 'New Application Submitted',
      message: 'APP-2026-0896 registered by Chawla Agro Exports Pvt Ltd.',
      timestamp: '1 hour ago',
      read: false,
      type: 'info',
      linkTo: '/applications'
    },
    {
      id: 'notif-3',
      title: 'Verification Completed',
      message: 'Defense security clearance approved for Garuda Advanced Systems.',
      timestamp: '3 hours ago',
      read: true,
      type: 'success',
      linkTo: '/evaluations'
    }
  ]);

  const [backendStatus, setBackendStatus] = useState<{
    connected: boolean;
    checking: boolean;
    message: string;
  }>({
    connected: false,
    checking: false,
    message: 'Operating in Demonstration Mode (FastAPI offline)'
  });

  // Sync to localStorage
  useEffect(() => { saveToStorage('applications', applications); }, [applications]);
  useEffect(() => { saveToStorage('documents', documents); }, [documents]);
  useEffect(() => { saveToStorage('findings', findings); }, [findings]);
  useEffect(() => { saveToStorage('rules', rules); }, [rules]);
  useEffect(() => { saveToStorage('auditEvents', auditEvents); }, [auditEvents]);
  useEffect(() => { saveToStorage('settings', settings); }, [settings]);

  // Recalculate stats whenever applications change
  useEffect(() => {
    const verified = applications.filter(a => a.status === 'VERIFIED').length;
    const pending = applications.filter(a => a.status === 'PENDING').length;
    const attention = applications.filter(a => a.status === 'ATTENTION_REQUIRED').length;
    const rejected = applications.filter(a => a.status === 'REJECTED').length;
    const total = applications.length;

    const complianceAvg = total > 0
      ? Math.round(applications.reduce((acc, curr) => acc + curr.complianceScore, 0) / total)
      : 84;

    setStats(prev => ({
      ...prev,
      totalApplications: total,
      pendingReviews: pending,
      verifiedApplications: verified,
      attentionRequired: attention,
      overallComplianceRate: complianceAvg
    }));
  }, [applications]);

  // Check backend health on initial mount
  const checkBackendHealth = async () => {
    setBackendStatus(prev => ({ ...prev, checking: true }));
    apiClient.setBaseUrl(settings.backendUrl);
    const result = await apiClient.checkHealth();
    setBackendStatus({
      connected: result.connected,
      checking: false,
      message: result.message
    });
  };

  useEffect(() => {
    checkBackendHealth();
  }, [settings.backendUrl]);

  // Helper to record an audit event
  const recordAuditEvent = (
    action: string,
    actionType: AuditEvent['actionType'],
    applicationId: string,
    details: string
  ) => {
    const newEvent: AuditEvent = {
      id: `aud-${Date.now()}`,
      timestamp: new Date().toISOString(),
      actor: {
        name: userProfile.name,
        role: userProfile.role
      },
      action,
      actionType,
      applicationId,
      details,
      ipAddress: '10.14.82.119 (Demo Session)'
    };
    setAuditEvents(prev => [newEvent, ...prev]);
  };

  // Add Application Action
  const addApplication = (appData: Omit<Application, 'id' | 'applicationId' | 'submissionDate' | 'passedChecksCount' | 'failedChecksCount' | 'reviewChecksCount'>): Application => {
    const seq = applications.length + 892;
    const appId = `APP-2026-${seq}`;
    const newApp: Application = {
      ...appData,
      id: `app-${Date.now()}`,
      applicationId: appId,
      submissionDate: new Date().toISOString(),
      passedChecksCount: 4,
      failedChecksCount: 0,
      reviewChecksCount: 1
    };

    setApplications(prev => [newApp, ...prev]);
    recordAuditEvent('Application Created', 'APPLICATION', appId, `New ${newApp.applicationType} registered for ${newApp.applicant.organizationName}.`);
    return newApp;
  };

  // Update Application Status Action
  const updateApplicationStatus = (id: string, status: ApplicationStatus, remarks?: string) => {
    setApplications(prev => prev.map(app => {
      if (app.id === id || app.applicationId === id) {
        const updated = {
          ...app,
          status,
          remarks: remarks !== undefined ? remarks : app.remarks
        };
        recordAuditEvent(
          `Application Status Updated: ${status}`,
          'DECISION',
          app.applicationId,
          remarks ? `Status changed to ${status}. Notes: ${remarks}` : `Status updated to ${status}.`
        );
        return updated;
      }
      return app;
    }));
  };

  // Document Upload Action
  const uploadDocuments = (applicationId: string, files: File[]): DocumentItem[] => {
    const app = applications.find(a => a.id === applicationId || a.applicationId === applicationId);
    const createdDocs: DocumentItem[] = files.map((file, idx) => {
      let inferredType: DocumentItem['documentType'] = 'PAN Card';
      const nameLower = file.name.toLowerCase();
      if (nameLower.includes('gst')) inferredType = 'GST Certificate';
      else if (nameLower.includes('resolution') || nameLower.includes('board')) inferredType = 'Board Resolution';
      else if (nameLower.includes('financial') || nameLower.includes('balance') || nameLower.includes('audit')) inferredType = 'Audited Financial Statement';
      else if (nameLower.includes('tax') || nameLower.includes('clearance')) inferredType = 'Tax Clearance';
      else if (nameLower.includes('incorporation') || nameLower.includes('mca')) inferredType = 'Certificate of Incorporation';
      else if (nameLower.includes('id') || nameLower.includes('aadhaar') || nameLower.includes('passport')) inferredType = 'Identity Proof';

      return {
        id: `doc-${Date.now()}-${idx}`,
        applicationId: app ? app.id : applicationId,
        documentType: inferredType,
        fileName: file.name,
        fileSize: file.size,
        mimeType: file.type || 'application/pdf',
        uploadedAt: new Date().toISOString(),
        processingStatus: 'PROCESSED',
        validationStatus: 'VALID',
        confidenceScore: 92,
        pageCount: 1,
        reviewerDecision: 'PENDING',
        reviewerNotes: 'Local demo upload: OCR and verification pipeline ready for FastAPI integration.',
        extractedFields: [
          {
            id: `fld-${Date.now()}-${idx}-1`,
            documentId: `doc-${Date.now()}-${idx}`,
            fieldKey: 'extracted_identifier',
            fieldLabel: 'Extracted Document Number',
            extractedValue: 'DEMO-' + Math.floor(100000 + Math.random() * 900000),
            confidence: 0.94,
            sourcePage: 1,
            status: 'MATCH',
            isVerified: true
          },
          {
            id: `fld-${Date.now()}-${idx}-2`,
            documentId: `doc-${Date.now()}-${idx}`,
            fieldKey: 'legal_entity',
            fieldLabel: 'Extracted Legal Name',
            extractedValue: app ? app.applicant.organizationName : 'Demonstration Entity',
            confidence: 0.91,
            sourcePage: 1,
            status: 'MATCH',
            isVerified: true
          }
        ]
      };
    });

    setDocuments(prev => [...createdDocs, ...prev]);

    // Update document count on application
    if (app) {
      setApplications(prev => prev.map(a => a.id === app.id ? { ...a, documentCount: a.documentCount + files.length } : a));
      recordAuditEvent(
        'Documents Uploaded',
        'DOCUMENT',
        app.applicationId,
        `Added ${files.length} document(s): ${files.map(f => f.name).join(', ')}.`
      );
    }

    return createdDocs;
  };

  // Update Document Decision
  const updateDocumentDecision = (docId: string, decision: ReviewDecisionStatus, notes?: string) => {
    setDocuments(prev => prev.map(doc => {
      if (doc.id === docId) {
        const updated = {
          ...doc,
          reviewerDecision: decision,
          reviewerNotes: notes !== undefined ? notes : doc.reviewerNotes
        };
        const app = applications.find(a => a.id === doc.applicationId);
        recordAuditEvent(
          `Document Decision: ${decision}`,
          'DECISION',
          app ? app.applicationId : doc.applicationId,
          `Document "${doc.fileName}" marked as ${decision}. ${notes ? `Remarks: ${notes}` : ''}`
        );
        return updated;
      }
      return doc;
    }));
  };

  // Update Finding Decision
  const updateFindingDecision = (
    findingId: string,
    decision: 'PENDING' | 'ACKNOWLEDGED' | 'OVERRIDDEN',
    comment?: string
  ) => {
    setFindings(prev => prev.map(f => {
      if (f.id === findingId) {
        const updated = {
          ...f,
          reviewerDecision: decision,
          reviewerComment: comment !== undefined ? comment : f.reviewerComment
        };
        const app = applications.find(a => a.id === f.applicationId);
        recordAuditEvent(
          `Finding Decision: ${decision}`,
          'DECISION',
          app ? app.applicationId : f.applicationId,
          `Rule ${f.ruleCode} (${f.ruleName}) marked as ${decision}. ${comment ? `Notes: ${comment}` : ''}`
        );
        return updated;
      }
      return f;
    }));
  };

  // Add Rule Action
  const addRule = (ruleData: Omit<RegulatoryRule, 'id'>): RegulatoryRule => {
    const newRule: RegulatoryRule = {
      ...ruleData,
      id: `rule-${Date.now()}`,
      isCustom: true
    };
    setRules(prev => [newRule, ...prev]);
    recordAuditEvent(
      'Regulatory Rule Created',
      'SYSTEM',
      'SYSTEM-GLOBAL',
      `Demonstration rule ${newRule.ruleCode} added under category ${newRule.category}.`
    );
    return newRule;
  };

  // Toggle Rule Status
  const toggleRuleStatus = (ruleId: string) => {
    setRules(prev => prev.map(r => {
      if (r.id === ruleId) {
        const toggled = !r.isActive;
        recordAuditEvent(
          `Rule ${r.ruleCode} ${toggled ? 'Activated' : 'Deactivated'}`,
          'SYSTEM',
          'SYSTEM-GLOBAL',
          `Rule ${r.name} status changed to ${toggled ? 'Active' : 'Inactive'}.`
        );
        return { ...r, isActive: toggled };
      }
      return r;
    }));
  };

  // Update Settings
  const updateSettings = (newSettings: Partial<SystemSettings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
  };

  // Reset to defaults
  const resetToDefaults = () => {
    localStorage.clear();
    setApplications(initialApplications);
    setDocuments(initialDocuments);
    setFindings(initialFindings);
    setRules(initialRules);
    setAuditEvents(initialAuditEvents);
    setSettings(defaultSettings);
    window.location.reload();
  };

  const markNotificationsAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const unreadNotificationCount = notifications.filter(n => !n.read).length;

  return (
    <AppContext.Provider
      value={{
        applications,
        documents,
        findings,
        rules,
        auditEvents,
        stats,
        userProfile,
        settings,
        notifications,
        unreadNotificationCount,
        backendStatus,
        addApplication,
        updateApplicationStatus,
        uploadDocuments,
        updateDocumentDecision,
        updateFindingDecision,
        addRule,
        toggleRuleStatus,
        updateSettings,
        checkBackendHealth,
        resetToDefaults,
        markNotificationsAsRead,
        searchQuery,
        setSearchQuery
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
