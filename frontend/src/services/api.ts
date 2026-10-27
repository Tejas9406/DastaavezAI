// Dastaavez AI - Centralized API Service Layer
// Prepared for seamless integration with teammate's FastAPI backend

import type {
  Application,
  DocumentItem,
  ComplianceFinding,
  RegulatoryRule,
  AuditEvent,
  DashboardStatistics,
  ApiResponse,
  ApplicationStatus,
  ReviewDecisionStatus
} from '../types';

import {
  initialApplications,
  initialRules,
  initialAuditEvents,
  initialDashboardStats
} from '../data/mockData';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

class ApiClient {
  private baseUrl: string;
  private isConnected: boolean = false;
  private lastHealthCheck: number = 0;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  public getLastHealthCheck(): number {
    return this.lastHealthCheck;
  }

  public getBaseUrl(): string {
    return this.baseUrl;
  }

  public setBaseUrl(url: string) {
    this.baseUrl = url;
  }

  /**
   * Pings the FastAPI health endpoint to check real backend availability.
   * Typical FastAPI endpoint: /health or /api/health
   */
  public async checkHealth(): Promise<{ connected: boolean; message: string }> {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 2000);

      const response = await fetch(`${this.baseUrl}/health`, {
        method: 'GET',
        headers: { 'Accept': 'application/json' },
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (response.ok) {
        this.isConnected = true;
        this.lastHealthCheck = Date.now();
        return { connected: true, message: `Connected to FastAPI Backend at ${this.baseUrl}` };
      } else {
        this.isConnected = false;
        return { connected: false, message: `FastAPI replied with status ${response.status}. Using demonstration mode.` };
      }
    } catch {
      this.isConnected = false;
      return {
        connected: false,
        message: `FastAPI backend at ${this.baseUrl} is currently offline. Operating in interactive demonstration mode.`
      };
    }
  }

  public isBackendConnected(): boolean {
    return this.isConnected;
  }

  /**
   * Generic request wrapper with graceful fallback to mock data provider
   */
  private async request<T>(
    endpoint: string,
    options: RequestInit = {},
    mockFallback: () => T
  ): Promise<ApiResponse<T>> {
    // If backend is active, attempt network fetch
    if (this.isConnected) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 5000);

        const response = await fetch(`${this.baseUrl}${endpoint}`, {
          ...options,
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            ...(options.headers || {})
          },
          signal: controller.signal
        });

        clearTimeout(timeoutId);

        if (response.ok) {
          const data = await response.json();
          return {
            success: true,
            data,
            isMock: false,
            timestamp: new Date().toISOString()
          };
        }
      } catch (err) {
        console.warn(`[Dastaavez AI] Backend call to ${endpoint} failed, falling back to mock demonstration data:`, err);
      }
    }

    // Default: Fallback to mock data provider
    return {
      success: true,
      data: mockFallback(),
      isMock: true,
      message: 'Demonstration Mode: Returning locally verified mock data',
      timestamp: new Date().toISOString()
    };
  }
}

export const apiClient = new ApiClient(BASE_URL);

// --- Applications Service ---
export const applicationsApi = {
  getAll: async (fallbackData: Application[]): Promise<ApiResponse<Application[]>> => {
    return {
      success: true,
      data: fallbackData.length > 0 ? fallbackData : initialApplications,
      isMock: !apiClient.isBackendConnected(),
      timestamp: new Date().toISOString()
    };
  },

  getById: async (id: string, fallbackData: Application[]): Promise<ApiResponse<Application | null>> => {
    const list = fallbackData.length > 0 ? fallbackData : initialApplications;
    const found = list.find(a => a.id === id || a.applicationId === id) || null;
    return {
      success: !!found,
      data: found,
      isMock: !apiClient.isBackendConnected(),
      timestamp: new Date().toISOString()
    };
  },

  updateStatus: async (
    id: string,
    status: ApplicationStatus,
    remarks?: string
  ): Promise<ApiResponse<{ id: string; status: ApplicationStatus; remarks?: string }>> => {
    return {
      success: true,
      data: { id, status, remarks },
      isMock: !apiClient.isBackendConnected(),
      timestamp: new Date().toISOString()
    };
  }
};

// --- Documents Service ---
export const documentsApi = {
  getByApplicationId: async (
    appId: string,
    fallbackDocs: DocumentItem[]
  ): Promise<ApiResponse<DocumentItem[]>> => {
    const docs = fallbackDocs.filter(d => d.applicationId === appId);
    return {
      success: true,
      data: docs,
      isMock: !apiClient.isBackendConnected(),
      timestamp: new Date().toISOString()
    };
  },

  updateDecision: async (
    docId: string,
    decision: ReviewDecisionStatus,
    notes?: string
  ): Promise<ApiResponse<{ docId: string; decision: ReviewDecisionStatus; notes?: string }>> => {
    return {
      success: true,
      data: { docId, decision, notes },
      isMock: !apiClient.isBackendConnected(),
      timestamp: new Date().toISOString()
    };
  }
};

// --- Findings / Evaluations Service ---
export const evaluationsApi = {
  getByApplicationId: async (
    appId: string,
    fallbackFindings: ComplianceFinding[]
  ): Promise<ApiResponse<ComplianceFinding[]>> => {
    const list = fallbackFindings.filter(f => f.applicationId === appId);
    return {
      success: true,
      data: list,
      isMock: !apiClient.isBackendConnected(),
      timestamp: new Date().toISOString()
    };
  },

  updateDecision: async (
    findingId: string,
    decision: 'PENDING' | 'ACKNOWLEDGED' | 'OVERRIDDEN',
    comment?: string
  ): Promise<ApiResponse<{ findingId: string; decision: string; comment?: string }>> => {
    return {
      success: true,
      data: { findingId, decision, comment },
      isMock: !apiClient.isBackendConnected(),
      timestamp: new Date().toISOString()
    };
  }
};

// --- Rules Service ---
export const rulesApi = {
  getAll: async (fallbackRules: RegulatoryRule[]): Promise<ApiResponse<RegulatoryRule[]>> => {
    return {
      success: true,
      data: fallbackRules.length > 0 ? fallbackRules : initialRules,
      isMock: !apiClient.isBackendConnected(),
      timestamp: new Date().toISOString()
    };
  }
};

// --- Audit Service ---
export const auditApi = {
  getAll: async (fallbackEvents: AuditEvent[]): Promise<ApiResponse<AuditEvent[]>> => {
    return {
      success: true,
      data: fallbackEvents.length > 0 ? fallbackEvents : initialAuditEvents,
      isMock: !apiClient.isBackendConnected(),
      timestamp: new Date().toISOString()
    };
  }
};

// --- Dashboard Statistics Service ---
export const statsApi = {
  getStats: async (): Promise<ApiResponse<DashboardStatistics>> => {
    return {
      success: true,
      data: initialDashboardStats,
      isMock: !apiClient.isBackendConnected(),
      timestamp: new Date().toISOString()
    };
  }
};
