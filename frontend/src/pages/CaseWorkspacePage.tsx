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
  ArrowLeft,
  Scale,
  Gavel,
  Info,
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

export const CaseWorkspacePage: React.FC<CaseWorkspacePageProps> = ({
  caseId,
  onBack,
  onOpenReport,
}) => {
  const [detail, setDetail] = useState<CaseDetail | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<'matrix' | 'reconciliation' | 'forensics' | 'history'>(
    'matrix'
  );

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
      <div className="h-[calc(100vh-120px)] flex items-center justify-center text-gov-text-muted">
        <div className="animate-spin w-6 h-6 border-2 border-navy-700 border-t-transparent rounded-full mr-3" />
        <span className="font-mono text-xs">Loading institutional scrutiny dossier...</span>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-120px)] flex flex-col bg-white overflow-hidden">
      {/* Top Application Context Bar */}
      <div className="border-b border-gov-border bg-gov-card px-6 py-3 flex flex-wrap items-center justify-between gap-3 shrink-0 shadow-gov-sm">
        <div className="flex items-center gap-4">
          <button
            onClick={onBack}
            className="text-xs font-semibold text-gov-text-secondary hover:text-navy-700 px-3 py-1.5 rounded-lg bg-white border border-gov-border hover:bg-gov-muted flex items-center gap-1.5 transition-colors shadow-gov-sm"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Queue</span>
          </button>

          <div>
            <div className="flex items-center gap-2.5">
              <span className="font-mono font-bold text-sm text-navy-800 px-2 py-0.5 rounded bg-navy-50 border border-navy-200">
                {detail.case_number}
              </span>
              <span className="text-gov-border">•</span>
              <h2 className="text-sm font-bold text-gov-text">{detail.institution_name}</h2>
              <span
                className={`text-[10px] font-mono px-2 py-0.5 rounded font-semibold ${
                  detail.status === 'APPROVED'
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-300'
                    : detail.status === 'DEFICIENCY_NOTICED'
                    ? 'bg-rose-50 text-rose-800 border border-rose-300'
                    : 'bg-amber-50 text-amber-800 border border-amber-300'
                }`}
              >
                {detail.status}
              </span>
            </div>
            <p className="text-[11px] text-gov-text-secondary mt-0.5">
              {detail.application_type} • Submitted: {detail.submitted_at?.split('T')[0]}
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2.5">
          <button
            onClick={handleEvaluate}
            className="px-3 py-1.5 rounded-lg bg-white hover:bg-gov-muted border border-gov-border text-gov-text text-xs font-medium flex items-center gap-1.5 transition-colors shadow-gov-sm"
          >
            <RefreshCw className="w-3.5 h-3.5 text-navy-600" />
            <span>Re-Evaluate Rules</span>
          </button>

          <button
            onClick={() => onOpenReport(caseId)}
            className="px-3 py-1.5 rounded-lg bg-white hover:bg-gov-muted border border-gov-border text-gov-text text-xs font-medium flex items-center gap-1.5 transition-colors shadow-gov-sm"
          >
            <Printer className="w-3.5 h-3.5 text-navy-600" />
            <span>Official Report</span>
          </button>

          <button
            onClick={openDispositionForCase}
            className="px-3.5 py-1.5 rounded-lg bg-navy-700 hover:bg-navy-800 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-gov-sm"
          >
            <Gavel className="w-3.5 h-3.5" />
            <span>Record Final Adjudication</span>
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
        <div className="h-full flex flex-col bg-gov-bg overflow-hidden">
          {/* Sub-tabs header */}
          <div className="border-b border-gov-border bg-white px-4 flex items-center gap-1 shadow-gov-sm shrink-0">
            <button
              onClick={() => setActiveTab('matrix')}
              className={`px-3 py-3 text-xs font-medium border-b-2 transition-colors flex items-center gap-1.5 ${
                activeTab === 'matrix'
                  ? 'border-navy-700 text-navy-800 font-bold'
                  : 'border-transparent text-gov-text-secondary hover:text-gov-text'
              }`}
            >
              <FileText className="w-3.5 h-3.5 text-navy-600" />
              <span>Evidence-to-Decision Matrix ({detail.findings.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('reconciliation')}
              className={`px-3 py-3 text-xs font-medium border-b-2 transition-colors flex items-center gap-1.5 ${
                activeTab === 'reconciliation'
                  ? 'border-navy-700 text-navy-800 font-bold'
                  : 'border-transparent text-gov-text-secondary hover:text-gov-text'
              }`}
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-navy-600" />
              <span>Cross-Document Reconciliation</span>
            </button>

            <button
              onClick={() => setActiveTab('forensics')}
              className={`px-3 py-3 text-xs font-medium border-b-2 transition-colors flex items-center gap-1.5 ${
                activeTab === 'forensics'
                  ? 'border-navy-700 text-navy-800 font-bold'
                  : 'border-transparent text-gov-text-secondary hover:text-gov-text'
              }`}
            >
              <ShieldAlert className="w-3.5 h-3.5 text-navy-600" />
              <span>Advisory Forensics</span>
            </button>

            <button
              onClick={() => setActiveTab('history')}
              className={`px-3 py-3 text-xs font-medium border-b-2 transition-colors flex items-center gap-1.5 ${
                activeTab === 'history'
                  ? 'border-navy-700 text-navy-800 font-bold'
                  : 'border-transparent text-gov-text-secondary hover:text-gov-text'
              }`}
            >
              <Clock className="w-3.5 h-3.5 text-navy-600" />
              <span>Dispositions ({detail.decisions.length})</span>
            </button>
          </div>

          {/* Sub-tab content */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {/* Tab 1: Evidence Matrix */}
            {activeTab === 'matrix' && (
              <div className="space-y-3.5">
                {detail.findings.length === 0 ? (
                  <div className="p-12 text-center text-gov-text-muted bg-white rounded-xl border border-gov-border">
                    <CheckCircle2 className="w-8 h-8 mx-auto mb-2 text-teal-600" />
                    <p className="text-xs font-medium">
                      No findings recorded. Click "Re-Evaluate Rules" to run the deterministic engine.
                    </p>
                  </div>
                ) : (
                  detail.findings.map((f) => {
                    const isDefect = f.outcome === 'INCONSISTENCY_DETECTED';
                    const isPass = f.outcome === 'PASS';

                    return (
                      <div
                        key={f.id}
                        className={`p-4 rounded-xl border transition-all shadow-gov-sm ${
                          isDefect
                            ? 'bg-rose-50/70 border-rose-200 hover:border-rose-300'
                            : isPass
                            ? 'bg-emerald-50/60 border-emerald-200'
                            : 'bg-amber-50/60 border-amber-200'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="space-y-1.5 flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <span
                                className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${
                                  isDefect
                                    ? 'bg-rose-100 text-rose-800 border border-rose-300'
                                    : isPass
                                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                                    : 'bg-amber-100 text-amber-800 border border-amber-300'
                                }`}
                              >
                                {isDefect ? 'DEFICIENCY DETECTED' : isPass ? 'VERIFIED COMPLIANT' : f.outcome}
                              </span>
                              <h3 className="text-xs font-bold text-gov-text truncate">
                                {f.summary}
                              </h3>
                            </div>

                            <p className="text-xs text-gov-text-secondary leading-relaxed">
                              {f.detailed_reason}
                            </p>

                            {/* Source Citation Trace */}
                            {f.source_document_name && (
                              <div className="pt-2 flex flex-wrap items-center gap-2 font-mono text-[11px] text-gov-text-muted">
                                <span className="font-semibold text-navy-700">Verified Citation:</span>
                                <span className="text-gov-text font-medium bg-white px-1.5 py-0.2 rounded border border-gov-border">
                                  {f.source_document_name}
                                </span>
                                <span>(Page {f.source_page || 1})</span>
                              </div>
                            )}
                          </div>

                          {/* Action Buttons */}
                          <div className="flex flex-col gap-1.5 shrink-0">
                            <button
                              onClick={() => handleJumpToEvidence(f)}
                              className="px-2.5 py-1.5 rounded-md bg-white hover:bg-navy-50 border border-navy-200 text-xs font-medium text-navy-700 flex items-center gap-1.5 transition-colors shadow-gov-sm"
                              title="Jump directly to this evidence citation in the left document viewer"
                            >
                              <Eye className="w-3.5 h-3.5 text-navy-600" />
                              <span>Jump to Trace</span>
                            </button>

                            <button
                              onClick={() => openDispositionForFinding(f)}
                              className="px-2.5 py-1.5 rounded-md bg-white hover:bg-gov-muted border border-gov-border text-xs font-medium text-gov-text-secondary hover:text-gov-text flex items-center justify-center transition-colors shadow-gov-sm"
                            >
                              <span>Adjudicate</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}

            {/* Tab 2: Cross-Document Reconciliation */}
            {activeTab === 'reconciliation' && (
              <div className="space-y-4">
                <div className="bg-white p-4 rounded-xl border border-gov-border shadow-gov-sm text-xs">
                  <h4 className="font-bold text-gov-text mb-1">
                    Pairwise Concordance Matrix Across Official Filings
                  </h4>
                  <p className="text-gov-text-secondary">
                    Compares extracted facts across registered land deeds, educational society registrations,
                    fire safety NOCs, and chartered accountant solvency certificates. Any discrepancies represent
                    statutory compliance defects.
                  </p>
                </div>

                <div className="bg-white border border-gov-border rounded-xl overflow-hidden shadow-gov-sm">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-gov-card-subtle text-gov-text-muted border-b border-gov-border font-bold text-[11px] uppercase tracking-wider">
                      <tr>
                        <th className="p-3">Statutory Claim Label</th>
                        <th className="p-3">Extracted & Normalized Value</th>
                        <th className="p-3">Source Document</th>
                        <th className="p-3">Page Citation</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gov-border-subtle">
                      {detail.claims.map((c) => (
                        <tr key={c.id} className="hover:bg-gov-card-subtle transition-colors">
                          <td className="p-3 font-semibold text-gov-text">{c.claim_label}</td>
                          <td className="p-3 font-mono text-teal-800 font-semibold bg-teal-50/50">
                            {c.normalized_value || c.extracted_raw_value}
                          </td>
                          <td className="p-3 text-gov-text-secondary">
                            {detail.documents.find((d) => d.id === c.document_id)?.file_name ||
                              'Document'}
                          </td>
                          <td className="p-3 font-mono text-gov-text-muted">Page {c.source_page}</td>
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
                {/* Non-conclusive legal disclaimer */}
                <div className="bg-indigo-50 border border-indigo-200 p-4 rounded-xl text-xs text-indigo-900 space-y-1.5 shadow-gov-sm">
                  <div className="flex items-center gap-2 font-bold text-indigo-950">
                    <Info className="w-4 h-4 text-indigo-700 shrink-0" />
                    <span>Non-Conclusive Advisory Forensics Notice</span>
                  </div>
                  <p className="text-indigo-800 text-xs leading-relaxed">
                    Digital metadata timestamps, incremental PDF updates, and editing software producer names
                    are weak advisory indicators with recognized benign explanations (such as scanning bureau
                    batch collation, optical character enhancement, or post-signing DSC stamps). They provide
                    advisory flags for human scrutiny and must <strong>never</strong> be used in isolation to allege fraud.
                  </p>
                </div>

                {detail.documents.map((doc) => (
                  <div
                    key={doc.id}
                    className="bg-white p-4 rounded-xl border border-gov-border shadow-gov-sm space-y-2.5"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-navy-700" />
                        <span className="font-bold text-gov-text">{doc.file_name}</span>
                      </div>
                      <span className="font-mono text-gov-text-muted text-[11px] bg-gov-muted px-2 py-0.5 rounded">
                        {doc.document_type}
                      </span>
                    </div>

                    <div className="text-xs space-y-1.5">
                      {doc.forensic_details?.signals && doc.forensic_details.signals.length > 0 ? (
                        doc.forensic_details.signals.map((sig, i) => (
                          <div
                            key={i}
                            className="text-rose-800 bg-rose-50 p-2 rounded border border-rose-200 text-xs flex items-start gap-2"
                          >
                            <AlertTriangle className="w-3.5 h-3.5 text-rose-600 shrink-0 mt-0.5" />
                            <span>{sig}</span>
                          </div>
                        ))
                      ) : (
                        <div className="text-teal-800 bg-teal-50 p-2 rounded border border-teal-200 text-xs flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-teal-600" />
                          <span>PDF container timestamps and producer metadata align with standard scan norms.</span>
                        </div>
                      )}

                      {/* Benign Explanations */}
                      {doc.forensic_details?.benign_explanations &&
                        doc.forensic_details.benign_explanations.length > 0 && (
                          <div className="mt-2 pt-2 border-t border-gov-border text-[11px] text-gov-text-secondary font-mono">
                            <span className="font-bold text-navy-800">Plausible Benign Context: </span>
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
              <div className="space-y-3.5">
                {detail.decisions.length === 0 ? (
                  <div className="p-12 text-center text-gov-text-muted text-xs bg-white rounded-xl border border-gov-border">
                    No human reviewer adjudications committed yet. Click "Record Final Adjudication" above to record a determination.
                  </div>
                ) : (
                  detail.decisions.map((dec) => (
                    <div
                      key={dec.id}
                      className="bg-white p-4 rounded-xl border border-gov-border shadow-gov-sm space-y-2 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-navy-800 font-mono px-2 py-0.5 rounded bg-navy-50 border border-navy-200">
                          {dec.decision}
                        </span>
                        <span className="text-gov-text-muted text-[11px] font-mono">
                          {dec.created_at?.split('T')[0]}
                        </span>
                      </div>
                      <p className="text-gov-text leading-relaxed italic bg-gov-card-subtle p-3 rounded-lg border border-gov-border">
                        "{dec.justification_notes}"
                      </p>
                      <div className="text-[11px] text-gov-text-secondary pt-1 flex items-center justify-between">
                        <span>
                          Adjudicated by: <strong>{dec.reviewer_name}</strong>
                        </span>
                        <span className="font-mono text-gov-text-muted">({dec.reviewer_role})</span>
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
