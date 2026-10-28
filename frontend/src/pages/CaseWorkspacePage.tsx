import React, { useState, useEffect } from 'react';
import {
  FileText,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ExternalLink,
  ShieldAlert,
  Printer,
  RefreshCw,
  Eye,
  Check,
  X,
  FileQuestion,
  HelpCircle,
  FileSpreadsheet,
} from 'lucide-react';
import { CaseDetail, FindingItem, ExtractedClaimItem, DocumentItem } from '../types';
import { ApiService } from '../services/api';
import { EvidenceViewer } from '../components/EvidenceViewer';
import { DispositionModal } from '../components/DispositionModal';

interface CaseWorkspacePageProps {
  caseId: string;
  onBack: () => void;
  onOpenReport: (caseId: string) => void;
}

export const CaseWorkspacePage: React.FC<CaseWorkspacePageProps> = ({ caseId, onBack, onOpenReport }) => {
  const [detail, setDetail] = useState<CaseDetail | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<'matrix' | 'reconciliation' | 'forensics' | 'history'>('matrix');

  // Synchronized Evidence Viewer State
  const [selectedDocumentId, setSelectedDocumentId] = useState<string | null>(null);
  const [targetSnippet, setTargetSnippet] = useState<string | null>(null);
  const [targetPage, setTargetPage] = useState<number | null>(null);

  // Disposition Modal State
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [modalTargetType, setModalTargetType] = useState<'APPLICATION' | 'FINDING'>('APPLICATION');
  const [modalTargetId, setModalTargetId] = useState<string>(caseId);
  const [modalTargetSummary, setModalTargetSummary] = useState<string>('');

  useEffect(() => {
    loadCaseDetail();
  }, [caseId]);

  const loadCaseDetail = async () => {
    setLoading(true);
    try {
      const data = await ApiService.getCaseDetail(caseId);
      setDetail(data);
      if (data.documents && data.documents.length > 0) {
        setSelectedDocumentId(data.documents[0].id);
      }
    } catch (err) {
      console.error('Failed to load case detail:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleEvaluate = async () => {
    try {
      await ApiService.evaluateCase(caseId);
      await loadCaseDetail();
    } catch (err) {
      console.error('Evaluation failed:', err);
    }
  };

  const handleJumpToEvidence = (finding: FindingItem) => {
    if (detail && finding.source_document_name) {
      const matchedDoc = detail.documents.find((d) => d.file_name === finding.source_document_name);
      if (matchedDoc) {
        setSelectedDocumentId(matchedDoc.id);
      }
    }
    setTargetPage(finding.source_page || 1);
    setTargetSnippet(finding.source_snippet || null);
  };

  const openDispositionForFinding = (f: FindingItem) => {
    setModalTargetType('FINDING');
    setModalTargetId(f.id);
    setModalTargetSummary(`Finding: ${f.summary} (${f.outcome})`);
    setModalOpen(true);
  };

  const openDispositionForCase = () => {
    if (!detail) return;
    setModalTargetType('APPLICATION');
    setModalTargetId(detail.id);
    setModalTargetSummary(`Case Dossier: ${detail.case_number} (${detail.institution_name})`);
    setModalOpen(true);
  };

  if (loading || !detail) {
    return (
      <div className="h-[calc(100vh-64px)] flex items-center justify-center text-slate-500">
        <div className="animate-spin w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full mr-3" />
        <span className="font-mono text-sm">Loading regulatory scrutiny dossier...</span>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-64px)] flex flex-col bg-obsidian-950 overflow-hidden">
      {/* Top Application Bar */}
      <div className="border-b border-obsidian-700 bg-obsidian-900 px-4 py-2.5 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="text-xs font-mono text-slate-400 hover:text-white px-2 py-1 rounded bg-obsidian-800 border border-obsidian-700"
          >
            ← Back to Queue
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm text-white">{detail.case_number}</span>
              <span className="text-slate-500">•</span>
              <span className="text-xs font-medium text-slate-300">{detail.institution_name}</span>
              <span className={`text-[10px] font-mono px-2 py-0.5 rounded font-semibold ${
                detail.status === 'APPROVED'
                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                  : detail.status === 'DEFICIENCY_NOTICED'
                  ? 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
                  : 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
              }`}>
                {detail.status}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 font-mono">
              {detail.application_type} • Submitted: {detail.submitted_at?.split('T')[0]}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handleEvaluate}
            className="px-2.5 py-1.5 rounded-md bg-obsidian-800 hover:bg-obsidian-700 border border-obsidian-600 text-slate-200 text-xs font-medium flex items-center gap-1.5 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Re-Evaluate Rules</span>
          </button>

          <button
            onClick={() => onOpenReport(caseId)}
            className="px-2.5 py-1.5 rounded-md bg-obsidian-800 hover:bg-obsidian-700 border border-obsidian-600 text-slate-200 text-xs font-medium flex items-center gap-1.5 transition-colors"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Compliance Dossier</span>
          </button>

          <button
            onClick={openDispositionForCase}
            className="px-3 py-1.5 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium flex items-center gap-1.5 transition-colors shadow-sm"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Record Final Disposition</span>
          </button>
        </div>
      </div>

      {/* Main Split-Screen Workstation */}
      <div className="flex-1 grid grid-cols-1 md:grid-cols-2 overflow-hidden">
        {/* Left Pane: Evidence Document Viewer */}
        <div className="h-full overflow-hidden">
          <EvidenceViewer
            documents={detail.documents}
            selectedDocumentId={selectedDocumentId}
            setSelectedDocumentId={setSelectedDocumentId}
            targetSnippet={targetSnippet}
            targetPage={targetPage}
          />
        </div>

        {/* Right Pane: Scrutiny Tabs & Findings */}
        <div className="h-full flex flex-col bg-obsidian-900/60 overflow-hidden">
          {/* Sub-tabs header */}
          <div className="border-b border-obsidian-700 bg-obsidian-900 px-4 flex items-center gap-2">
            <button
              onClick={() => setActiveTab('matrix')}
              className={`px-3 py-2.5 text-xs font-medium border-b-2 transition-colors flex items-center gap-1.5 ${
                activeTab === 'matrix'
                  ? 'border-emerald-500 text-emerald-400 font-semibold'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Evidence-to-Decision Matrix ({detail.findings.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('reconciliation')}
              className={`px-3 py-2.5 text-xs font-medium border-b-2 transition-colors flex items-center gap-1.5 ${
                activeTab === 'reconciliation'
                  ? 'border-emerald-500 text-emerald-400 font-semibold'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>Cross-Doc Reconciliation</span>
            </button>

            <button
              onClick={() => setActiveTab('forensics')}
              className={`px-3 py-2.5 text-xs font-medium border-b-2 transition-colors flex items-center gap-1.5 ${
                activeTab === 'forensics'
                  ? 'border-emerald-500 text-emerald-400 font-semibold'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>Advisory Forensics</span>
            </button>

            <button
              onClick={() => setActiveTab('history')}
              className={`px-3 py-2.5 text-xs font-medium border-b-2 transition-colors flex items-center gap-1.5 ${
                activeTab === 'history'
                  ? 'border-emerald-500 text-emerald-400 font-semibold'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Dispositions ({detail.decisions.length})</span>
            </button>
          </div>

          {/* Sub-tab content */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {/* Tab 1: Evidence Matrix */}
            {activeTab === 'matrix' && (
              <div className="space-y-3">
                {detail.findings.length === 0 ? (
                  <div className="p-8 text-center text-slate-500">
                    <CheckCircle2 className="w-8 h-8 mx-auto mb-2 text-emerald-500/50" />
                    <p className="text-xs">No findings recorded. Click "Re-Evaluate Rules" to run the deterministic engine.</p>
                  </div>
                ) : (
                  detail.findings.map((f) => (
                    <div
                      key={f.id}
                      className={`p-3.5 rounded-lg border transition-all ${
                        f.outcome === 'INCONSISTENCY_DETECTED'
                          ? 'bg-rose-950/20 border-rose-500/40 hover:border-rose-500/70'
                          : f.outcome === 'PASS'
                          ? 'bg-emerald-950/20 border-emerald-500/30'
                          : 'bg-amber-950/20 border-amber-500/30'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded font-bold ${
                              f.outcome === 'INCONSISTENCY_DETECTED'
                                ? 'bg-rose-500/20 text-rose-300'
                                : f.outcome === 'PASS'
                                ? 'bg-emerald-500/20 text-emerald-300'
                                : 'bg-amber-500/20 text-amber-300'
                            }`}>
                              {f.outcome}
                            </span>
                            <span className="text-xs font-semibold text-white">{f.summary}</span>
                          </div>

                          <p className="text-xs text-slate-300 font-sans leading-relaxed">
                            {f.detailed_reason}
                          </p>

                          {/* Source Citation Trace */}
                          {f.source_document_name && (
                            <div className="pt-2 flex items-center gap-2 font-mono text-[11px] text-slate-400">
                              <span className="text-slate-500">Citation:</span>
                              <span className="text-slate-300">{f.source_document_name}</span>
                              <span>(Page {f.source_page || 1})</span>
                            </div>
                          )}
                        </div>

                        {/* Interactive Action Buttons */}
                        <div className="flex flex-col gap-1.5 shrink-0">
                          <button
                            onClick={() => handleJumpToEvidence(f)}
                            className="px-2.5 py-1 rounded bg-obsidian-800 hover:bg-obsidian-700 border border-obsidian-600 text-xs font-mono text-emerald-400 flex items-center gap-1 transition-colors"
                            title="Navigate document canvas to this citation"
                          >
                            <Eye className="w-3 h-3" />
                            <span>Jump to Trace</span>
                          </button>

                          <button
                            onClick={() => openDispositionForFinding(f)}
                            className="px-2.5 py-1 rounded bg-obsidian-800 hover:bg-obsidian-700 border border-obsidian-600 text-xs font-mono text-slate-300 flex items-center gap-1 transition-colors"
                          >
                            <span>Adjudicate</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* Tab 2: Cross-Document Reconciliation */}
            {activeTab === 'reconciliation' && (
              <div className="space-y-4">
                <div className="bg-obsidian-950/80 p-3 rounded-lg border border-obsidian-700 text-xs">
                  <h4 className="font-semibold text-white mb-1">Cross-Document Pairwise Concordance</h4>
                  <p className="text-slate-400">
                    Compares extracted facts across legal title deeds, statutory affidavits, and financial statements. Discrepancies represent potential compliance defects.
                  </p>
                </div>

                <div className="border border-obsidian-700 rounded-lg overflow-hidden">
                  <table className="w-full text-left text-xs font-mono">
                    <thead className="bg-obsidian-800 text-slate-400 border-b border-obsidian-700">
                      <tr>
                        <th className="p-2.5">Statutory Claim</th>
                        <th className="p-2.5">Extracted Value</th>
                        <th className="p-2.5">Source Document</th>
                        <th className="p-2.5">Page</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-obsidian-800">
                      {detail.claims.map((c) => (
                        <tr key={c.id} className="hover:bg-obsidian-800/40">
                          <td className="p-2.5 font-sans font-medium text-slate-200">{c.claim_label}</td>
                          <td className="p-2.5 text-emerald-300 font-semibold">{c.normalized_value || c.extracted_raw_value}</td>
                          <td className="p-2.5 text-slate-400">
                            {detail.documents.find((d) => d.id === c.document_id)?.file_name || 'Document'}
                          </td>
                          <td className="p-2.5 text-slate-500">Page {c.source_page}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Tab 3: Advisory Forensics */}
            {activeTab === 'forensics' && (
              <div className="space-y-4">
                <div className="bg-indigo-950/20 border border-indigo-500/30 p-3 rounded-lg text-xs text-indigo-300 space-y-1">
                  <div className="flex items-center gap-2 font-semibold">
                    <ShieldAlert className="w-4 h-4 text-indigo-400" />
                    <span>Non-Conclusive Advisory Forensics Notice</span>
                  </div>
                  <p className="text-slate-400 text-[11px] leading-relaxed">
                    Digital metadata timestamps, incremental updates, and editing software signatures are weak indicators with recognized benign explanations (such as scanning bureau collation or post-signing DSC stamps). They are advisory flags for human scrutiny and must never be used to declare physical fraud.
                  </p>
                </div>

                {detail.documents.map((doc) => (
                  <div key={doc.id} className="bg-obsidian-950/80 p-3.5 rounded-lg border border-obsidian-700 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-white">{doc.file_name}</span>
                      <span className="font-mono text-slate-400 text-[11px]">{doc.document_type}</span>
                    </div>

                    <div className="text-xs space-y-1">
                      {doc.forensic_details?.signals && doc.forensic_details.signals.length > 0 ? (
                        doc.forensic_details.signals.map((sig, i) => (
                          <div key={i} className="text-rose-300/90 text-xs flex items-start gap-1.5">
                            <span className="text-rose-400 font-bold">•</span>
                            <span>{sig}</span>
                          </div>
                        ))
                      ) : (
                        <div className="text-emerald-400 text-xs flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Container timestamps and metadata align with standard scan norms.</span>
                        </div>
                      )}

                      {/* Benign Explanations */}
                      {doc.forensic_details?.benign_explanations && doc.forensic_details.benign_explanations.length > 0 && (
                        <div className="mt-2 pt-2 border-t border-obsidian-800 text-[11px] text-slate-400 font-mono">
                          <span className="text-slate-500 font-bold">Plausible Benign Context: </span>
                          <span>{doc.forensic_details.benign_explanations.join(' ')}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Tab 4: Disposition History */}
            {activeTab === 'history' && (
              <div className="space-y-3">
                {detail.decisions.length === 0 ? (
                  <div className="p-8 text-center text-slate-500 text-xs">
                    No human reviewer dispositions recorded yet. Click "Record Final Disposition" to submit adjudication.
                  </div>
                ) : (
                  detail.decisions.map((dec) => (
                    <div key={dec.id} className="bg-obsidian-950/80 p-3.5 rounded-lg border border-obsidian-700 space-y-1.5 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-emerald-400 font-mono">{dec.decision}</span>
                        <span className="text-slate-500 text-[11px] font-mono">{dec.created_at?.split('T')[0]}</span>
                      </div>
                      <p className="text-slate-300 font-mono text-[11px]">"{dec.justification_notes}"</p>
                      <div className="text-[10px] text-slate-500 font-mono pt-1">
                        Recorded by: {dec.reviewer_name} ({dec.reviewer_role})
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Disposition Modal */}
      <DispositionModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        caseId={caseId}
        targetType={modalTargetType}
        targetId={modalTargetId}
        targetSummary={modalTargetSummary}
        onSuccess={loadCaseDetail}
      />
    </div>
  );
};

