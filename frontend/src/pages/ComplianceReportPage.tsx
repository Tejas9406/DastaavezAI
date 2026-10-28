import React, { useState, useEffect } from 'react';
import { Printer, ArrowLeft, ShieldCheck, CheckCircle2, AlertTriangle, FileText } from 'lucide-react';
import { ApiService } from '../services/api';

interface ComplianceReportPageProps {
  caseId: string;
  onBack: () => void;
}

export const ComplianceReportPage: React.FC<ComplianceReportPageProps> = ({ caseId, onBack }) => {
  const [report, setReport] = useState<any | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    loadReport();
  }, [caseId]);

  const loadReport = async () => {
    setLoading(true);
    try {
      const data = await ApiService.getCaseReport(caseId);
      setReport(data);
    } catch (err) {
      console.error('Failed to load report:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !report) {
    return (
      <div className="h-[calc(100vh-64px)] flex items-center justify-center text-slate-500 font-mono text-xs">
        Generating official regulatory compliance dossier...
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      {/* Print Controls (Hidden during print) */}
      <div className="print:hidden flex items-center justify-between pb-4 border-b border-obsidian-700">
        <button
          onClick={onBack}
          className="px-3 py-1.5 rounded-lg bg-obsidian-800 hover:bg-obsidian-700 border border-obsidian-700 text-xs font-mono text-slate-300 flex items-center gap-1.5 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Scrutiny Workspace</span>
        </button>

        <button
          onClick={() => window.print()}
          className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium flex items-center gap-2 transition-colors shadow-sm"
        >
          <Printer className="w-4 h-4" />
          <span>Print / Export PDF Dossier</span>
        </button>
      </div>

      {/* Official Printable Report Container */}
      <div className="bg-white text-slate-900 rounded-xl p-8 shadow-2xl space-y-8 font-sans print:shadow-none print:p-0">
        {/* Header Memo */}
        <div className="border-b-2 border-slate-900 pb-4 flex justify-between items-start">
          <div>
            <div className="flex items-center gap-2 text-slate-900 font-bold text-lg uppercase tracking-wide">
              <span>DASTAAVEZ AI • STATUTORY SCRUTINY DOSSIER</span>
            </div>
            <p className="text-xs text-slate-600 font-mono mt-0.5">
              SIH 2026 · Challenge SIH26261 • Official Scrutiny Record
            </p>
          </div>

          <div className="text-right text-xs font-mono text-slate-600">
            <div>Case Ref: <strong>{report.case_overview.case_number}</strong></div>
            <div>Date: {report.report_metadata.generated_at?.split('T')[0]}</div>
          </div>
        </div>

        {/* Institutional Overview */}
        <div className="grid grid-cols-2 gap-4 text-xs font-mono bg-slate-50 p-4 rounded-lg border border-slate-200">
          <div>
            <span className="text-slate-500 block uppercase text-[10px]">Institution Name</span>
            <span className="font-bold text-slate-900 text-sm font-sans">{report.case_overview.institution_name}</span>
          </div>

          <div>
            <span className="text-slate-500 block uppercase text-[10px]">Scrutiny Category</span>
            <span className="font-semibold text-slate-800">{report.case_overview.application_type}</span>
          </div>

          <div>
            <span className="text-slate-500 block uppercase text-[10px]">Current Determination Status</span>
            <span className="font-bold text-slate-900">{report.case_overview.current_status}</span>
          </div>

          <div>
            <span className="text-slate-500 block uppercase text-[10px]">Advisory Risk Metric</span>
            <span className="font-bold text-slate-900">{report.case_overview.risk_score} / 100.0</span>
          </div>
        </div>

        {/* Ingested Documents & Fingerprints */}
        <div className="space-y-2">
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider font-mono border-b border-slate-200 pb-1">
            1. Audited Regulatory Documents (Cryptographic Chain of Custody)
          </h3>
          <table className="w-full text-left text-xs font-mono border border-slate-200">
            <thead className="bg-slate-100 text-slate-700">
              <tr>
                <th className="p-2 border-b">Document Type</th>
                <th className="p-2 border-b">File Name</th>
                <th className="p-2 border-b">SHA-256 Checksum</th>
                <th className="p-2 border-b">Pages</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {report.documents_audited.map((d: any, idx: number) => (
                <tr key={idx}>
                  <td className="p-2 font-semibold text-slate-800">{d.document_type}</td>
                  <td className="p-2 text-slate-600">{d.file_name}</td>
                  <td className="p-2 text-[10px] text-slate-500">{d.sha256_hash.slice(0, 16)}...</td>
                  <td className="p-2 text-slate-700">{d.pages}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Automated Machine Findings */}
        <div className="space-y-2">
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider font-mono border-b border-slate-200 pb-1">
            2. Automated Machine Findings & Cross-Document Reconciliation
          </h3>
          <div className="space-y-2 text-xs">
            {report.machine_findings.map((f: any, idx: number) => (
              <div key={idx} className="p-3 rounded border border-slate-200 bg-slate-50 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900">{f.summary}</span>
                  <span className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold ${
                    f.outcome === 'INCONSISTENCY_DETECTED'
                      ? 'bg-rose-100 text-rose-800 border border-rose-300'
                      : 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                  }`}>
                    {f.outcome}
                  </span>
                </div>
                <p className="text-slate-700 leading-relaxed">{f.detailed_reason}</p>
                {f.source_document && (
                  <div className="text-[10px] text-slate-500 font-mono pt-1">
                    Verified Citation: {f.source_document} (Page {f.source_page}) — "{f.source_snippet}"
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Human Reviewer Dispositions */}
        <div className="space-y-2">
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider font-mono border-b border-slate-200 pb-1">
            3. Human Scrutiny Officer Adjudications & Dispositions
          </h3>
          {report.human_reviewer_dispositions.length === 0 ? (
            <p className="text-xs text-slate-500 italic">No human dispositions committed yet.</p>
          ) : (
            <div className="space-y-2 text-xs">
              {report.human_reviewer_dispositions.map((dec: any, idx: number) => (
                <div key={idx} className="p-3 rounded border border-slate-300 bg-slate-50 space-y-1">
                  <div className="flex justify-between font-mono text-[11px]">
                    <span className="font-bold text-slate-900">Determination: {dec.decision}</span>
                    <span className="text-slate-600">{dec.recorded_at?.split('T')[0]}</span>
                  </div>
                  <p className="text-slate-800 italic">"{dec.justification_notes}"</p>
                  <div className="text-[10px] text-slate-500 font-mono">
                    Officer: {dec.reviewer_name} ({dec.reviewer_role})
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Cryptographic Sign-Off */}
        <div className="pt-6 border-t border-slate-300 flex justify-between items-end text-xs font-mono text-slate-600">
          <div>
            <p>Verification Algorithm: RFC 8785 Canonical JSON • SHA-256</p>
            <p>System Fingerprint: Dastaavez AI v3.1.0 (Local-First Engine)</p>
          </div>
          <div className="text-right">
            <div className="w-48 border-b border-slate-400 mb-1" />
            <p className="text-[11px] font-sans">Authorized Scrutiny Officer Signature</p>
          </div>
        </div>
      </div>
    </div>
  );
};

