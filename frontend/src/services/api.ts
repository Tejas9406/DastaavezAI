import {
  ApplicationItem,
  CaseDetail,
  RegulatoryRuleItem,
  AuditEventItem,
  AuditVerificationResponse,
  DemoRole,
} from '../types';

const API_BASE = '/api/v1';

export class ApiService {
  private static role: DemoRole = 'reviewer';
  private static userName: string = 'Dr. Rajesh Varma (Simulated Reviewer)';

  static setDemoContext(role: DemoRole, name: string) {
    this.role = role;
    this.userName = name;
  }

  static getDemoContext(): { role: DemoRole; name: string } {
    return { role: this.role, name: this.userName };
  }

  private static getHeaders(): HeadersInit {
    return {
      'Content-Type': 'application/json',
      'X-Dastaavez-Role': this.role,
      'X-Dastaavez-User': this.userName,
    };
  }

  static async listCases(status?: string, priority?: string): Promise<ApplicationItem[]> {
    const params = new URLSearchParams();
    if (status) params.append('status', status);
    if (priority) params.append('priority', priority);

    const res = await fetch(`${API_BASE}/cases?${params.toString()}`, {
      headers: this.getHeaders(),
    });
    if (!res.ok) throw new Error(`Failed to load cases: ${res.statusText}`);
    return res.json();
  }

  static async getCaseDetail(caseId: string): Promise<CaseDetail> {
    const res = await fetch(`${API_BASE}/cases/${caseId}`, {
      headers: this.getHeaders(),
    });
    if (!res.ok) throw new Error(`Failed to load case detail: ${res.statusText}`);
    return res.json();
  }

  static async evaluateCase(caseId: string): Promise<any> {
    const res = await fetch(`${API_BASE}/cases/${caseId}/evaluate`, {
      method: 'POST',
      headers: this.getHeaders(),
    });
    if (!res.ok) throw new Error(`Failed to evaluate case: ${res.statusText}`);
    return res.json();
  }

  static async createCase(institutionName: string, applicationType: string, priority: string): Promise<any> {
    const res = await fetch(`${API_BASE}/cases`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({
        institution_name: institutionName,
        application_type: applicationType,
        priority: priority,
      }),
    });
    if (!res.ok) throw new Error(`Failed to create case: ${res.statusText}`);
    return res.json();
  }

  static async uploadDocument(caseId: string, documentType: string, file: File): Promise<any> {
    const formData = new FormData();
    formData.append('document_type', documentType);
    formData.append('file', file);

    const res = await fetch(`${API_BASE}/cases/${caseId}/documents/upload`, {
      method: 'POST',
      headers: {
        'X-Dastaavez-Role': this.role,
        'X-Dastaavez-User': this.userName,
      },
      body: formData,
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || `Upload failed: ${res.statusText}`);
    }
    return res.json();
  }

  static async recordDisposition(
    caseId: string,
    targetType: string,
    targetId: string,
    decision: string,
    justificationNotes: string
  ): Promise<any> {
    const res = await fetch(`${API_BASE}/cases/${caseId}/dispositions`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({
        target_type: targetType,
        target_id: targetId,
        decision: decision,
        justification_notes: justificationNotes,
      }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || `Failed to record disposition: ${res.statusText}`);
    }
    return res.json();
  }

  static async listRules(): Promise<RegulatoryRuleItem[]> {
    const res = await fetch(`${API_BASE}/rules`, {
      headers: this.getHeaders(),
    });
    if (!res.ok) throw new Error(`Failed to list rules: ${res.statusText}`);
    return res.json();
  }

  static async listAuditEvents(caseId?: string): Promise<AuditEventItem[]> {
    const url = caseId ? `${API_BASE}/audit/events?application_id=${caseId}` : `${API_BASE}/audit/events`;
    const res = await fetch(url, {
      headers: this.getHeaders(),
    });
    if (!res.ok) throw new Error(`Failed to list audit events: ${res.statusText}`);
    return res.json();
  }

  static async verifyAuditChain(): Promise<AuditVerificationResponse> {
    const res = await fetch(`${API_BASE}/audit/verify`, {
      headers: this.getHeaders(),
    });
    if (!res.ok) throw new Error(`Failed to verify audit chain: ${res.statusText}`);
    return res.json();
  }

  static async getCaseReport(caseId: string): Promise<any> {
    const res = await fetch(`${API_BASE}/cases/${caseId}/report`, {
      headers: this.getHeaders(),
    });
    if (!res.ok) throw new Error(`Failed to generate case report: ${res.statusText}`);
    return res.json();
  }

  static async getDocumentText(docId: string): Promise<any> {
    const res = await fetch(`${API_BASE}/documents/${docId}/text`, {
      headers: this.getHeaders(),
    });
    if (!res.ok) throw new Error(`Failed to load document text: ${res.statusText}`);
    return res.json();
  }
}

