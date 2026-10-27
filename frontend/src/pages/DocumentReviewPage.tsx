import React, { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  FileText,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Sparkles,
  Info
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { StatusBadge } from '../components/common/StatusBadge';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import type { ReviewDecisionStatus } from '../types';

export const DocumentReviewPage: React.FC = () => {
  const { applications, documents, updateDocumentDecision } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();

  const appIdParam = searchParams.get('appId') || (applications[0]?.id || '');
  const docIdParam = searchParams.get('docId');

  const [selectedAppId, setSelectedAppId] = useState<string>(appIdParam);

  const currentApp = applications.find(a => a.id === selectedAppId || a.applicationId === selectedAppId);
  const appDocs = useMemo(() => {
    return documents.filter(d => d.applicationId === currentApp?.id || d.applicationId === currentApp?.applicationId);
  }, [documents, currentApp]);

  const [selectedDocId, setSelectedDocId] = useState<string>(() => {
    if (docIdParam && appDocs.some(d => d.id === docIdParam)) return docIdParam;
    return appDocs[0]?.id || '';
  });

  // Keep selectedDoc synced if app changes
  const activeDoc = appDocs.find(d => d.id === selectedDocId) || appDocs[0];

  // Reviewer Notes state
  const [localNotes, setLocalNotes] = useState<string>(activeDoc?.reviewerNotes || '');

  // Modal Dialogs for Consequential Actions
  const [dialogConfig, setDialogConfig] = useState<{
    isOpen: boolean;
    type: ReviewDecisionStatus;
    title: string;
    description: string;
    confirmLabel: string;
    confirmVariant: 'primary' | 'danger' | 'warning' | 'success';
    requireRemarks: boolean;
  }>({
    isOpen: false,
    type: 'APPROVED',
    title: '',
    description: '',
    confirmLabel: '',
    confirmVariant: 'primary',
    requireRemarks: false
  });

  const openConfirmation = (type: ReviewDecisionStatus) => {
    if (type === 'APPROVED') {
      setDialogConfig({
        isOpen: true,
        type: 'APPROVED',
        title: 'Approve Document Verification',
        description: `Are you sure you want to approve "${activeDoc?.fileName}"? This confirms that extracted statutory fields match regulatory requirements.`,
        confirmLabel: 'Approve Document',
        confirmVariant: 'success',
        requireRemarks: false
      });
    } else if (type === 'REJECTED') {
      setDialogConfig({
        isOpen: true,
        type: 'REJECTED',
        title: 'Reject Document Submission',
        description: `Rejecting "${activeDoc?.fileName}" will update the compliance status. Explicit reviewer remarks are required explaining non-compliance.`,
        confirmLabel: 'Reject Document',
        confirmVariant: 'danger',
        requireRemarks: true
      });
    } else if (type === 'CORRECTION_REQUESTED') {
      setDialogConfig({
        isOpen: true,
        type: 'CORRECTION_REQUESTED',
        title: 'Request Applicant Correction',
        description: `Flag "${activeDoc?.fileName}" as requiring manual verification or revised submission (e.g. smudged rubber seal, truncated page).`,
        confirmLabel: 'Request Correction',
        confirmVariant: 'warning',
        requireRemarks: true
      });
    }
  };

  const handleConfirmDecision = (remarks: string) => {
    if (!activeDoc) return;
    updateDocumentDecision(activeDoc.id, dialogConfig.type, remarks || localNotes);
    setLocalNotes(remarks || localNotes);
    setDialogConfig(prev => ({ ...prev, isOpen: false }));
  };

  return (
    <div className="space-y-6">
      {/* Top Application Selector & Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">
              Document &amp; OCR Verification Workspace
            </h2>
            <span className="text-xs px-2 py-0.5 rounded bg-blue-100 text-blue-700 font-bold">
              Reviewer Mode
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Inspect extracted metadata, compare against expected values, and verify evidentiary provenance.
          </p>
        </div>

        {/* Application Selector */}
        <div className="flex items-center gap-2">
          <label className="text-xs font-semibold text-slate-500 whitespace-nowrap">Dossier:</label>
          <select
            value={selectedAppId}
            onChange={(e) => {
              setSelectedAppId(e.target.value);
              setSearchParams({ appId: e.target.value });
            }}
            className="text-xs font-medium bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          >
            {applications.map((app) => (
              <option key={app.id} value={app.id}>
                {app.applicationId} — {app.applicant.organizationName}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Reviewer Dual Pane Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (4 cols on lg): Document List & Document Preview Simulator */}
        <div className="lg:col-span-5 space-y-4">
          {/* Documents Tabs / List */}
          <div className="bg-white rounded-xl border border-slate-200/80 p-4 shadow-xs">
            <h3 className="font-bold text-slate-900 text-xs uppercase tracking-wider mb-3">
              Application Documents ({appDocs.length})
            </h3>

            <div className="space-y-2">
              {appDocs.map((doc) => (
                <button
                  key={doc.id}
                  onClick={() => {
                    setSelectedDocId(doc.id);
                    setLocalNotes(doc.reviewerNotes || '');
                  }}
                  className={`w-full text-left p-3 rounded-lg border transition-all flex items-start justify-between gap-3 ${
                    activeDoc?.id === doc.id
                      ? 'bg-blue-50/70 border-blue-400 ring-1 ring-blue-400/20'
                      : 'bg-white hover:bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 text-xs truncate">
                        {doc.documentType}
                      </span>
                      <StatusBadge status={doc.reviewerDecision} size="sm" />
                    </div>
                    <p className="text-[11px] text-slate-500 font-mono mt-0.5 truncate">
                      {doc.fileName}
                    </p>
                  </div>
                  <span className="text-[10px] font-semibold text-slate-400 mt-0.5">
                    {doc.pageCount} pg
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Interactive Document Preview Simulator */}
          {activeDoc && (
            <div className="bg-slate-900 rounded-xl border border-slate-800 shadow-md overflow-hidden text-white">
              {/* Toolbar */}
              <div className="p-3 border-b border-slate-800 flex items-center justify-between text-xs bg-slate-950">
                <span className="font-medium text-slate-300 truncate max-w-[200px]">
                  {activeDoc.fileName}
                </span>
                <div className="flex items-center gap-2 text-slate-400">
                  <span className="text-[11px]">Page 1 of {activeDoc.pageCount}</span>
                </div>
              </div>

              {/* Simulated Document Canvas Sheet */}
              <div className="p-4 bg-slate-950/60 min-h-[380px] flex items-center justify-center relative">
                <div className="w-full max-w-sm bg-white text-slate-900 rounded shadow-2xl p-6 text-[10px] font-mono leading-relaxed space-y-3 relative border border-slate-200">
                  {/* Watermark / Header */}
                  <div className="text-center border-b border-slate-200 pb-2">
                    <p className="font-bold text-xs uppercase tracking-wide text-slate-800">
                      {activeDoc.documentType.toUpperCase()}
                    </p>
                    <p className="text-[9px] text-slate-400">OFFICIAL STATUTORY RECORD &bull; MCA / ITD VERIFIED</p>
                  </div>

                  {/* Highlighted Extracted Blocks */}
                  {activeDoc.extractedFields.map((fld) => (
                    <div
                      key={fld.id}
                      className="p-1.5 rounded bg-blue-50/80 border border-blue-300 relative group cursor-pointer hover:bg-blue-100 transition-colors"
                    >
                      <span className="text-[9px] text-blue-700 font-bold block">
                        [{fld.fieldLabel}]
                      </span>
                      <span className="font-bold text-slate-900 text-xs">{fld.extractedValue}</span>
                      <span className="absolute -top-2 right-1 px-1 rounded bg-blue-600 text-white text-[8px] font-bold">
                        OCR {(fld.confidence * 100).toFixed(0)}%
                      </span>
                    </div>
                  ))}

                  <div className="text-[9px] text-slate-400 pt-2 border-t border-slate-100 flex justify-between">
                    <span>SECURITY CODE: 994-2026-X</span>
                    <span>UDIN / DIN VERIFIED</span>
                  </div>
                </div>
              </div>

              <div className="p-3 border-t border-slate-800 bg-slate-950 text-slate-400 text-xs flex items-center justify-between">
                <span className="text-[11px]">Format: {activeDoc.mimeType}</span>
                <span className="text-[11px] font-mono">
                  {(activeDoc.fileSize / (1024 * 1024)).toFixed(2)} MB
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Right Column (7 cols on lg): Extracted Fields Inspector & Decision Panel */}
        <div className="lg:col-span-7 space-y-5">
          {activeDoc ? (
            <>
              {/* Document Overview & OCR Summary Card */}
              <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-slate-900 text-base">
                        {activeDoc.documentType}
                      </h3>
                      <StatusBadge status={activeDoc.reviewerDecision} size="md" />
                    </div>
                    <p className="text-xs text-slate-500 font-mono mt-0.5">
                      {activeDoc.fileName}
                    </p>
                  </div>

                  <div className="text-right">
                    <span className="text-xs text-slate-400 block font-medium">Algorithmic Confidence</span>
                    <span className="text-base font-bold font-mono text-emerald-600">
                      {activeDoc.confidenceScore}% Validated
                    </span>
                  </div>
                </div>

                {/* Extracted Fields Table */}
                <div className="mt-4">
                  <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider mb-2.5 flex items-center gap-2">
                    <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                    <span>Extracted Metadata Fields ({activeDoc.extractedFields.length})</span>
                  </h4>

                  <div className="overflow-x-auto rounded-lg border border-slate-200">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
                          <th className="py-2.5 px-3">Field Key / Label</th>
                          <th className="py-2.5 px-3">Extracted Value</th>
                          <th className="py-2.5 px-3">Expected Reference</th>
                          <th className="py-2.5 px-3 text-center">Confidence</th>
                          <th className="py-2.5 px-3 text-center">Page</th>
                          <th className="py-2.5 px-3 text-right">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {activeDoc.extractedFields.map((field) => (
                          <tr key={field.id} className="hover:bg-slate-50/70">
                            <td className="py-2.5 px-3">
                              <span className="font-semibold text-slate-800">{field.fieldLabel}</span>
                              <span className="block font-mono text-[10px] text-slate-400">{field.fieldKey}</span>
                            </td>
                            <td className="py-2.5 px-3 font-mono font-bold text-slate-900">
                              {field.extractedValue}
                            </td>
                            <td className="py-2.5 px-3 text-slate-500 font-mono text-[11px]">
                              {field.expectedValue || '—'}
                            </td>
                            <td className="py-2.5 px-3 text-center">
                              <span className="font-mono font-semibold text-emerald-700">
                                {(field.confidence * 100).toFixed(0)}%
                              </span>
                            </td>
                            <td className="py-2.5 px-3 text-center font-mono text-slate-500">
                              Pg {field.sourcePage}
                            </td>
                            <td className="py-2.5 px-3 text-right">
                              <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${
                                field.status === 'MATCH'
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : field.status === 'MISMATCH'
                                  ? 'bg-rose-50 text-rose-700'
                                  : 'bg-amber-50 text-amber-700'
                              }`}>
                                {field.status === 'MATCH' ? 'Exact Match' : field.status === 'MISMATCH' ? 'Discrepancy' : 'Check Required'}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* Reviewer Sign-off & Consequential Decision Card */}
              <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-xs space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">Official Reviewer Sign-off</h3>
                    <p className="text-xs text-slate-500">
                      Record review findings into the local verification audit ledger
                    </p>
                  </div>
                  <span className="text-xs text-blue-600 bg-blue-50 px-2.5 py-1 rounded font-semibold border border-blue-200">
                    Dr. Rajesh Varma
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Reviewer Notes / Evidence Rationale
                  </label>
                  <textarea
                    rows={3}
                    value={localNotes}
                    onChange={(e) => setLocalNotes(e.target.value)}
                    placeholder="Document observations, cross-references with MCA/GST records, or reasons for flagging..."
                    className="w-full text-xs rounded-lg border border-slate-300 p-3 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                  />
                </div>

                <div className="p-3 bg-amber-50/70 border border-amber-200 rounded-lg text-xs text-amber-900 leading-relaxed flex items-start gap-2">
                  <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <span>
                    Approval and rejection actions update the local demonstration state and append to the tamper-evident audit log. When FastAPI backend is online, decisions are signed via API.
                  </span>
                </div>

                {/* Consequential Action Buttons */}
                <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                  <button
                    onClick={() => openConfirmation('CORRECTION_REQUESTED')}
                    className="px-4 py-2 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 text-xs font-bold flex items-center gap-1.5 transition-colors"
                  >
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                    <span>Request Correction</span>
                  </button>

                  <button
                    onClick={() => openConfirmation('REJECTED')}
                    className="px-4 py-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-300 text-xs font-bold flex items-center gap-1.5 transition-colors"
                  >
                    <XCircle className="w-3.5 h-3.5 text-rose-600" />
                    <span>Reject Document</span>
                  </button>

                  <button
                    onClick={() => openConfirmation('APPROVED')}
                    className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 transition-colors shadow-2xs"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Approve Document</span>
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-slate-500">
              <FileText className="w-8 h-8 mx-auto text-slate-300 mb-2" />
              <p className="font-semibold text-sm text-slate-700">No Document Selected</p>
              <p className="text-xs text-slate-400 mt-1">
                Select a document from the left to inspect extracted fields and record a verification decision.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Confirmation Dialog Modal */}
      <ConfirmDialog
        isOpen={dialogConfig.isOpen}
        title={dialogConfig.title}
        description={dialogConfig.description}
        confirmLabel={dialogConfig.confirmLabel}
        confirmVariant={dialogConfig.confirmVariant}
        requireRemarks={dialogConfig.requireRemarks}
        onConfirm={handleConfirmDecision}
        onClose={() => setDialogConfig(prev => ({ ...prev, isOpen: false }))}
      />
    </div>
  );
};
