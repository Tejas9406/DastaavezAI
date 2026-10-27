import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  FileCheck2,
  Calendar,
  User,
  Mail,
  Phone,
  FileText,
  ShieldCheck,
  AlertTriangle,
  History,
  ExternalLink,
  Save,
  CheckCircle2,
  Clock,
  Sparkles
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { StatusBadge } from '../components/common/StatusBadge';

export const ApplicationDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { applications, documents, findings, auditEvents, updateApplicationStatus } = useApp();

  const application = applications.find(a => a.id === id || a.applicationId === id);
  const appDocs = documents.filter(d => d.applicationId === application?.id || d.applicationId === application?.applicationId);
  const appFindings = findings.filter(f => f.applicationId === application?.id || f.applicationId === application?.applicationId);
  const appAudits = auditEvents.filter(e => e.applicationId === application?.applicationId || e.applicationId === application?.id);

  const [reviewerNotes, setReviewerNotes] = useState(application?.remarks || '');
  const [saveSuccess, setSaveSuccess] = useState(false);

  if (!application) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
        <AlertTriangle className="w-10 h-10 text-amber-500 mx-auto mb-3" />
        <h3 className="text-base font-bold text-slate-800">Application Record Not Found</h3>
        <p className="text-xs text-slate-500 mt-1">
          The requested application ID does not exist in the local registry.
        </p>
        <Link
          to="/applications"
          className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Applications</span>
        </Link>
      </div>
    );
  }

  const handleSaveNotes = () => {
    updateApplicationStatus(application.id, application.status, reviewerNotes);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2500);
  };

  return (
    <div className="space-y-6">
      {/* Top Navigation & Breadcrumb */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            to="/applications"
            className="p-2 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-slate-600 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold font-mono text-slate-900 tracking-tight">
                {application.applicationId}
              </h2>
              <StatusBadge status={application.status} size="md" />
              <StatusBadge status={application.priority} size="sm" />
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              {application.applicant.organizationName} &bull; Submitted on{' '}
              {new Date(application.submissionDate).toLocaleDateString([], {
                month: 'long',
                day: 'numeric',
                year: 'numeric'
              })}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to={`/review?appId=${application.id}`}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition-colors"
          >
            <FileCheck2 className="w-4 h-4" />
            <span>Launch Document Review Workspace</span>
          </Link>
        </div>
      </div>

      {/* Main Grid: Left Details & Right Side Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Applicant Profile & Extracted Findings */}
        <div className="lg:col-span-2 space-y-6">
          {/* Applicant Dossier Card */}
          <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs p-5">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-lg bg-blue-50 text-blue-600">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">Applicant Entity Dossier</h3>
                  <p className="text-xs text-slate-500">Official statutory registration details</p>
                </div>
              </div>
              <span className="text-xs px-2.5 py-1 rounded bg-slate-100 font-semibold text-slate-700">
                {application.applicationType}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4 text-xs">
              <div>
                <span className="text-slate-400 font-medium">Legal Entity Name</span>
                <p className="font-bold text-slate-900 text-sm mt-0.5">
                  {application.applicant.organizationName}
                </p>
              </div>

              <div>
                <span className="text-slate-400 font-medium">Authorized Signatory</span>
                <p className="font-semibold text-slate-800 mt-0.5 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-slate-400" />
                  <span>{application.applicant.name}</span>
                </p>
              </div>

              <div>
                <span className="text-slate-400 font-medium">Permanent Account Number (PAN)</span>
                <p className="font-mono font-bold text-slate-900 text-xs mt-0.5 bg-slate-50 px-2 py-1 rounded border border-slate-200 inline-block">
                  {application.applicant.panNumber}
                </p>
              </div>

              <div>
                <span className="text-slate-400 font-medium">GSTIN Registration</span>
                <p className="font-mono font-bold text-slate-900 text-xs mt-0.5 bg-slate-50 px-2 py-1 rounded border border-slate-200 inline-block">
                  {application.applicant.gstNumber || 'Not Applicable / Exempt'}
                </p>
              </div>

              <div>
                <span className="text-slate-400 font-medium">Contact Email</span>
                <p className="text-slate-800 font-medium mt-0.5 flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-slate-400" />
                  <span>{application.applicant.contactEmail}</span>
                </p>
              </div>

              <div>
                <span className="text-slate-400 font-medium">Contact Phone</span>
                <p className="text-slate-800 font-medium mt-0.5 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-slate-400" />
                  <span>{application.applicant.contactPhone}</span>
                </p>
              </div>

              <div className="sm:col-span-2 pt-2 border-t border-slate-100">
                <span className="text-slate-400 font-medium">Registered Address</span>
                <p className="text-slate-800 font-medium mt-0.5">
                  {application.applicant.address}, {application.applicant.city}, {application.applicant.state} - {application.applicant.pincode}
                </p>
              </div>
            </div>
          </div>

          {/* Submitted Documents List */}
          <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs p-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-slate-600" />
                <h3 className="font-bold text-slate-900 text-sm">Submitted Document Package</h3>
              </div>
              <span className="text-xs text-slate-500 font-semibold">
                {appDocs.length} files attached
              </span>
            </div>

            <div className="space-y-3 mt-4">
              {appDocs.length > 0 ? (
                appDocs.map((doc) => (
                  <div
                    key={doc.id}
                    className="p-3.5 rounded-lg border border-slate-200 hover:border-blue-300 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/50"
                  >
                    <div className="flex items-start gap-3">
                      <div className="p-2 rounded bg-blue-100 text-blue-700 mt-0.5">
                        <FileText className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900 text-xs">{doc.documentType}</span>
                          <StatusBadge status={doc.reviewerDecision} size="sm" />
                        </div>
                        <p className="text-slate-500 text-[11px] font-mono mt-0.5">{doc.fileName}</p>
                        <div className="flex items-center gap-3 text-[11px] text-slate-400 mt-1">
                          <span>{(doc.fileSize / (1024 * 1024)).toFixed(2)} MB</span>
                          <span>&bull;</span>
                          <span>{doc.pageCount} page(s)</span>
                          <span>&bull;</span>
                          <span className="text-emerald-600 font-semibold">
                            OCR Confidence: {doc.confidenceScore}%
                          </span>
                        </div>
                      </div>
                    </div>

                    <Link
                      to={`/review?appId=${application.id}&docId=${doc.id}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-blue-600 hover:text-white text-slate-700 text-xs font-semibold border border-slate-200 transition-colors shadow-2xs self-start sm:self-center"
                    >
                      <FileCheck2 className="w-3.5 h-3.5" />
                      <span>Inspect OCR</span>
                    </Link>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-500 py-4 text-center">
                  No documents currently associated with this application.
                </p>
              )}
            </div>
          </div>

          {/* Compliance Findings & Rule Results */}
          <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs p-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-blue-600" />
                <h3 className="font-bold text-slate-900 text-sm">Regulatory Compliance Checks</h3>
              </div>
              <Link to="/evaluations" className="text-xs text-blue-600 hover:underline font-semibold">
                View all rules &rarr;
              </Link>
            </div>

            <div className="space-y-3 mt-4">
              {appFindings.map((finding) => (
                <div
                  key={finding.id}
                  className="p-3.5 rounded-lg border border-slate-200/90 bg-white space-y-2 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded text-[11px]">
                        {finding.ruleCode}
                      </span>
                      <span className="font-bold text-slate-900">{finding.ruleName}</span>
                    </div>
                    <StatusBadge status={finding.result} size="sm" />
                  </div>

                  <p className="text-slate-600 leading-relaxed">{finding.explanation}</p>

                  <div className="bg-slate-50 p-2.5 rounded border border-slate-100 text-[11px] grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div>
                      <span className="text-slate-400 font-medium">Expected Statutory Value:</span>
                      <p className="font-mono text-slate-800 font-semibold">{finding.expectedValue || 'Mandatory Compliance'}</p>
                    </div>
                    <div>
                      <span className="text-slate-400 font-medium">Extracted Value from Evidence:</span>
                      <p className="font-mono text-slate-800 font-semibold">{finding.extractedValue || 'Extracted during scan'}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                    <span>Evidence Source: {finding.sourceDocument} {finding.sourcePage ? `(Page ${finding.sourcePage})` : ''}</span>
                    <span className="text-slate-600 font-medium">Sign-off: {finding.reviewerDecision}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right 1 Col: Score, Reviewer Notes & Application Audit Log */}
        <div className="space-y-6">
          {/* Compliance Score Gauge Card */}
          <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs p-5">
            <h3 className="font-bold text-slate-900 text-sm mb-1">Compliance Score</h3>
            <p className="text-xs text-slate-500 mb-4">Multi-factor algorithmic verification rating</p>

            <div className="flex items-center justify-center p-4">
              <div className="relative w-32 h-32 flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                  <path
                    className="text-slate-100"
                    strokeWidth="3.5"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <path
                    className={`${
                      application.complianceScore >= 90
                        ? 'text-emerald-500'
                        : application.complianceScore >= 70
                        ? 'text-blue-600'
                        : 'text-rose-500'
                    }`}
                    strokeDasharray={`${application.complianceScore}, 100`}
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                </svg>
                <div className="absolute text-center">
                  <span className="text-2xl font-bold font-mono text-slate-900">
                    {application.complianceScore}%
                  </span>
                  <p className="text-[10px] text-slate-400 font-semibold uppercase">Verified</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center text-xs pt-3 border-t border-slate-100">
              <div className="p-2 bg-emerald-50 rounded">
                <span className="block font-bold text-emerald-700">{application.passedChecksCount}</span>
                <span className="text-[10px] text-emerald-600">Passed</span>
              </div>
              <div className="p-2 bg-amber-50 rounded">
                <span className="block font-bold text-amber-700">{application.reviewChecksCount}</span>
                <span className="text-[10px] text-amber-600">Review</span>
              </div>
              <div className="p-2 bg-rose-50 rounded">
                <span className="block font-bold text-rose-700">{application.failedChecksCount}</span>
                <span className="text-[10px] text-rose-600">Failed</span>
              </div>
            </div>
          </div>

          {/* Official Reviewer Notes Form */}
          <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-slate-900 text-sm">Reviewer Remarks</h3>
              {saveSuccess && (
                <span className="text-xs text-emerald-600 font-semibold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Saved</span>
                </span>
              )}
            </div>

            <textarea
              rows={4}
              value={reviewerNotes}
              onChange={(e) => setReviewerNotes(e.target.value)}
              placeholder="Record official reviewer observations, flags, or directives..."
              className="w-full text-xs rounded-lg border border-slate-300 p-2.5 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
            />

            <button
              onClick={handleSaveNotes}
              className="mt-3 w-full py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Update Remarks</span>
            </button>
          </div>

          {/* Application-Specific Audit Events */}
          <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-slate-900 text-sm">Application History</h3>
              <History className="w-4 h-4 text-slate-400" />
            </div>

            <div className="space-y-3">
              {appAudits.length > 0 ? (
                appAudits.map((evt) => (
                  <div key={evt.id} className="text-xs border-l-2 border-slate-300 pl-3 py-0.5">
                    <p className="font-semibold text-slate-900">{evt.action}</p>
                    <p className="text-slate-500 text-[11px] mt-0.5">{evt.details}</p>
                    <span className="text-[10px] text-slate-400 mt-1 block">
                      {new Date(evt.timestamp).toLocaleString()} &bull; {evt.actor.name}
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-400 py-3 text-center">
                  No individual events logged yet.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
