import React, { useState, useEffect } from 'react';
import {
  Printer,
  ArrowLeft,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Scale,
} from 'lucide-react';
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
      <div className="h-[calc(100vh-120px)] flex items-center justify-center text-gov-text-muted font-mono text-xs">
        <div className="animate-spin w-5 h-5 border-2 border-navy-700 border-t-transparent rounded-full mr-2.5" />
        <span>Generating official regulatory compliance dossier...</span>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-8 space-y-6">
      {/* Print Controls (Hidden during print) */}
      <div className="print:hidden flex items-center justify-between pb-4 border-b border-gov-border">
        <button
          onClick={onBack}
          className="px-3.5 py-2 rounded-lg bg-white hover:bg-gov-muted border border-gov-border text-xs font-semibold text-gov-text flex items-center gap-2 transition-colors shadow-gov-sm"
        >
          <ArrowLeft className="w-4 h-4 text-navy-700" />
          <span>Back to Scrutiny Workspace</span>
        </button>

        <button
          onClick={() => window.print()}
          className="px-4 py-2 rounded-lg bg-navy-700 hover:bg-navy-800 text-white text-xs font-semibold flex items-center gap-2 transition-colors shadow-gov-sm"
        >
          <Printer className="w-4 h-4" />
          <span>Print / Export PDF Dossier</span>
        </button>
      </div>

      {/* Official Printable Report Container */}
      <div className="bg-white text-slate-900 rounded-xl p-10 shadow-gov-md space-y-8 font-sans border border-slate-300 print:border-none print:shadow-none print:p-0">
        {/* Header Memo */}
        <div className="border-b-2 border-slate-900 pb-5 flex justify-between items-start">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-navy-900 font-bold text-lg uppercase tracking-wide">
              <Scale className="w-6 h-6 text-navy-800" />
              <span>DASTAAVEZ AI · REGULATORY SCRUTINY COMPLIANCE DOSSIER</span>
            </div>
            <p className="text-xs text-slate-600 font-mono">
              SIH 2026 · Challenge SIH26261 · Official Institutional Affiliation Scrutiny Record
            </p>
          </div>

          <div className="text-right text-xs font-mono text-slate-700 space-y-0.5">
            <div>
              Dossier Ref: <strong className="text-navy-900">{report.case_overview.case_number}</strong>
            </div>
            <div>Date: {report.report_metadata.generated_at?.split('T')[0]}</div>
          </div>
        </div>

        {/* Institutional Overview */}
        <div className="grid grid-cols-2 gap-4 text-xs font-mono bg-slate-50 p-5 rounded-lg border border-slate-300">
          <div>
            <span className="text-slate-500 block uppercase text-[10px] font-bold">
              Institution Legal Name
            </span>
            <span className="font-bold text-slate-900 text-sm font-sans mt-0.5 block">
              {report.case_overview.institution_name}
            </span>
          </div>

          <div>
            <span className="text-slate-500 block uppercase text-[10px] font-bold">
              Scrutiny Category
            </span>
            <span className="font-semibold text-slate-800 mt-0.5 block">
              {report.case_overview.application_type}
            </span>
          </div>

          <div>
            <span className="text-slate-500 block uppercase text-[10px] font-bold">
              Current Scrutiny Determination
            </span>
            <span className="font-bold text-slate-900 mt-0.5 block">
              {report.case_overview.current_status}
            </span>
          </div>

          <div>
            <span className="text-slate-500 block uppercase text-[10px] font-bold">
              Advisory Risk Index
            </span>
            <span className="font-bold text-slate-900 mt-0.5 block">
              {report.case_overview.risk_score} / 100.0
            </span>
          </div>
        </div>

        {/* Ingested Documents & Fingerprints */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider font-mono border-b border-slate-300 pb-1.5">
            1. Audited Regulatory Documents (Cryptographic Chain of Custody)
          </h3>
          <table className="w-full text-left text-xs font-mono border border-slate-300">
            <thead className="bg-slate-100 text-slate-800 font-bold">
              <tr>
                <th className="p-2.5 border-b border-slate-300">Document Type</th>
                <th className="p-2.5 border-b border-slate-300">File Name</th>
                <th className="p-2.5 border-b border-slate-300">SHA-256 Checksum</th>
                <th className="p-2.5 border-b border-slate-300">Pages</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {report.documents_audited.map((d: any, idx: number) => (
                <tr key={idx}>
                  <td className="p-2.5 font-semibold text-slate-900 font-sans">{d.document_type}</td>
                  <td className="p-2.5 text-slate-700">{d.file_name}</td>
                  <td className="p-2.5 text-[11px] text-slate-600 font-mono">
                    {d.sha256_hash.slice(0, 20)}...
                  </td>
                  <td className="p-2.5 text-slate-800">{d.pages}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Automated Machine Findings */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider font-mono border-b border-slate-300 pb-1.5">
            2. Automated Machine Findings & Cross-Document Reconciliation
          </h3>
          <div className="space-y-2.5 text-xs">
            {report.machine_findings.map((f: any, idx: number) => (
              <div key={idx} className="p-4 rounded border border-slate-300 bg-slate-50 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900 text-xs">{f.summary}</span>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                      f.outcome === 'INCONSISTENCY_DETECTED'
                        ? 'bg-rose-100 text-rose-800 border border-rose-300'
                        : 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                    }`}
                  >
                    {f.outcome}
                  </span>
                </div>
                <p className="text-slate-700 leading-relaxed font-sans">{f.detailed_reason}</p>
                {f.source_document && (
                  <div className="text-[11px] text-slate-600 font-mono pt-1">
                    Verified Citation: <strong>{f.source_document}</strong> (Page {f.source_page}) — "
                    {f.source_snippet}"
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Human Reviewer Dispositions */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider font-mono border-b border-slate-300 pb-1.5">
            3. Human Scrutiny Officer Adjudications & Determinations
          </h3>
          {report.human_reviewer_dispositions.length === 0 ? (
            <p className="text-xs text-slate-500 italic">No human dispositions committed yet.</p>
          ) : (
            <div className="space-y-2.5 text-xs">
              {report.human_reviewer_dispositions.map((dec: any, idx: number) => (
                <div key={idx} className="p-4 rounded border border-slate-300 bg-slate-50 space-y-1.5">
                  <div className="flex justify-between font-mono text-[11px]">
                    <span className="font-bold text-navy-900">
                      Determination: {dec.decision}
                    </span>
                    <span className="text-slate-600">{dec.recorded_at?.split('T')[0]}</span>
                  </div>
                  <p className="text-slate-800 italic font-sans leading-relaxed">
                    "{dec.justification_notes}"
                  </p>
                  <div className="text-[11px] text-slate-600 font-mono">
                    Scrutiny Officer: <strong>{dec.reviewer_name}</strong> ({dec.reviewer_role})
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Cryptographic Sign-Off */}
        <div className="pt-8 border-t-2 border-slate-900 flex justify-between items-end text-xs font-mono text-slate-600">
          <div className="space-y-1">
            <p>Verification Standard: RFC 8785 Canonical JSON · SHA-256 Block Chaining</p>
            <p>System Fingerprint: Dastaavez AI v3.1.0 (Local-First Scrutiny Workbench)</p>
          </div>
          <div className="text-right">
            <div className="w-56 border-b border-slate-500 mb-1.5" />
            <p className="text-xs font-sans font-bold text-slate-800">
              Authorized Scrutiny Officer Signature
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
