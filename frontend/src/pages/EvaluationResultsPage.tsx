import React, { useState, useMemo } from 'react';
import {
  ShieldAlert,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  FileText
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { StatusBadge } from '../components/common/StatusBadge';
import type { ComplianceFinding } from '../types';

export const EvaluationResultsPage: React.FC = () => {
  const { applications, findings, updateFindingDecision, searchQuery } = useApp();

  const [selectedResult, setSelectedResult] = useState<string>('ALL');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedAppId, setSelectedAppId] = useState<string>('ALL');

  // Override dialog state
  const [activeFinding, setActiveFinding] = useState<ComplianceFinding | null>(null);
  const [overrideRemarks, setOverrideRemarks] = useState<string>('');

  const filteredFindings = useMemo(() => {
    return findings.filter((f) => {
      // Global search
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        f.ruleName.toLowerCase().includes(q) ||
        f.ruleCode.toLowerCase().includes(q) ||
        f.explanation.toLowerCase().includes(q) ||
        f.sourceDocument.toLowerCase().includes(q);

      // Result filter
      const matchesResult = selectedResult === 'ALL' || f.result === selectedResult;

      // Category filter
      const matchesCategory = selectedCategory === 'ALL' || f.category === selectedCategory;

      // Application filter
      const matchesApp = selectedAppId === 'ALL' || f.applicationId === selectedAppId;

      return matchesSearch && matchesResult && matchesCategory && matchesApp;
    });
  }, [findings, searchQuery, selectedResult, selectedCategory, selectedAppId]);

  const passCount = findings.filter(f => f.result === 'PASS').length;
  const failCount = findings.filter(f => f.result === 'FAIL').length;
  const reviewCount = findings.filter(f => f.result === 'REVIEW').length;

  const handleOverrideSubmit = (decision: 'ACKNOWLEDGED' | 'OVERRIDDEN') => {
    if (!activeFinding) return;
    updateFindingDecision(activeFinding.id, decision, overrideRemarks);
    setActiveFinding(null);
    setOverrideRemarks('');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            Regulatory Compliance Findings &amp; Evaluations
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Traceable rule evaluation findings cross-referenced against submitted evidentiary documents.
          </p>
        </div>

        {/* Application Selector */}
        <div className="flex items-center gap-2">
          <label className="text-xs font-semibold text-slate-500">Filter Dossier:</label>
          <select
            value={selectedAppId}
            onChange={(e) => setSelectedAppId(e.target.value)}
            className="text-xs font-medium bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          >
            <option value="ALL">All Application Dossiers</option>
            {applications.map((app) => (
              <option key={app.id} value={app.id}>
                {app.applicationId} — {app.applicant.organizationName}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Evaluation Summary Banner / KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500">Total Rule Checks</span>
            <p className="text-2xl font-bold font-mono text-slate-900 mt-1">{findings.length}</p>
          </div>
          <div className="p-2.5 rounded-lg bg-blue-50 text-blue-600">
            <ShieldAlert className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-emerald-700">PASS (Satisfied)</span>
            <p className="text-2xl font-bold font-mono text-emerald-600 mt-1">{passCount}</p>
          </div>
          <div className="p-2.5 rounded-lg bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-amber-700">REVIEW (Human Check)</span>
            <p className="text-2xl font-bold font-mono text-amber-600 mt-1">{reviewCount}</p>
          </div>
          <div className="p-2.5 rounded-lg bg-amber-50 text-amber-600">
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-rose-700">FAIL (Discrepancy)</span>
            <p className="text-2xl font-bold font-mono text-rose-600 mt-1">{failCount}</p>
          </div>
          <div className="p-2.5 rounded-lg bg-rose-50 text-rose-600">
            <XCircle className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Filter Tabs & Category Selector */}
      <div className="bg-white rounded-xl border border-slate-200/80 p-4 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 text-xs">
        {/* Result Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-slate-400 font-semibold mr-1">Finding Status:</span>
          {[
            { id: 'ALL', label: 'All Findings' },
            { id: 'PASS', label: `PASS (${passCount})` },
            { id: 'REVIEW', label: `REVIEW (${reviewCount})` },
            { id: 'FAIL', label: `FAIL (${failCount})` }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSelectedResult(tab.id)}
              className={`px-3 py-1.5 rounded-lg font-bold transition-colors ${
                selectedResult === tab.id
                  ? 'bg-blue-600 text-white shadow-2xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Category Filter */}
        <div className="flex items-center gap-2">
          <span className="text-slate-400 font-medium">Category:</span>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="text-xs font-medium bg-slate-50 border border-slate-300 rounded-lg px-3 py-1.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          >
            <option value="ALL">All Categories</option>
            <option value="Identity">Identity</option>
            <option value="Financial">Financial</option>
            <option value="Taxation">Taxation</option>
            <option value="Corporate Governance">Corporate Governance</option>
            <option value="Statutory Eligibility">Statutory Eligibility</option>
          </select>
        </div>
      </div>

      {/* Findings List */}
      <div className="space-y-4">
        {filteredFindings.length > 0 ? (
          filteredFindings.map((finding) => (
            <div
              key={finding.id}
              className={`bg-white rounded-xl border p-5 shadow-xs transition-all space-y-3.5 ${
                finding.result === 'FAIL'
                  ? 'border-rose-200 hover:border-rose-300'
                  : finding.result === 'REVIEW'
                  ? 'border-amber-200 hover:border-amber-300'
                  : 'border-slate-200 hover:border-blue-300'
              }`}
            >
              {/* Finding Top Row */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono font-bold text-xs bg-slate-100 text-slate-700 px-2 py-0.5 rounded border border-slate-200">
                    {finding.ruleCode}
                  </span>
                  <h3 className="font-bold text-slate-900 text-sm">{finding.ruleName}</h3>
                  <span className="text-[11px] font-medium text-slate-400 font-mono">
                    ({finding.ruleVersion})
                  </span>
                </div>

                <div className="flex items-center gap-2 self-start sm:self-auto">
                  <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                    {finding.category}
                  </span>
                  <StatusBadge status={finding.result} size="md" />
                </div>
              </div>

              {/* Finding Explanation */}
              <p className="text-xs text-slate-700 leading-relaxed">
                {finding.explanation}
              </p>

              {/* Comparison Grid: Expected vs Extracted */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-slate-50 p-3 rounded-lg border border-slate-200/70">
                <div>
                  <span className="text-slate-400 font-semibold text-[11px] block">
                    Statutory Rule Benchmark:
                  </span>
                  <p className="font-mono font-bold text-slate-800 mt-0.5">
                    {finding.expectedValue || 'Mandatory Regulatory Adherence'}
                  </p>
                </div>

                <div>
                  <span className="text-slate-400 font-semibold text-[11px] block">
                    Extracted from Submitted Evidence:
                  </span>
                  <p className="font-mono font-bold text-slate-900 mt-0.5">
                    {finding.extractedValue || 'Derived from OCR Parsing'}
                  </p>
                </div>
              </div>

              {/* Evidence Snippet & Traceability Reference */}
              {finding.evidenceText && (
                <div className="p-3 bg-blue-50/50 rounded-lg border border-blue-100 text-xs">
                  <span className="font-semibold text-blue-900 block text-[11px] mb-0.5">
                    Verifiable Document Evidence Quote:
                  </span>
                  <p className="font-mono text-slate-700 text-[11px] leading-relaxed">
                    {finding.evidenceText}
                  </p>
                </div>
              )}

              {/* Bottom Row: Source Reference & Reviewer Decision */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 text-xs text-slate-500">
                <div className="flex items-center gap-2">
                  <FileText className="w-3.5 h-3.5 text-slate-400" />
                  <span>
                    Source: <strong className="text-slate-700 font-mono">{finding.sourceDocument}</strong>{' '}
                    {finding.sourcePage ? `(Page ${finding.sourcePage})` : ''}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-slate-500 text-[11px]">
                    Decision:{' '}
                    <strong className="text-slate-800 font-semibold">
                      {finding.reviewerDecision}
                    </strong>
                    {finding.reviewerComment && ` — "${finding.reviewerComment}"`}
                  </span>

                  <button
                    onClick={() => setActiveFinding(finding)}
                    className="px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-[11px] transition-colors"
                  >
                    Reviewer Sign-off
                  </button>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-slate-500">
            <ShieldCheck className="w-8 h-8 mx-auto text-slate-300 mb-2" />
            <p className="font-semibold text-sm text-slate-700">No Findings Match Filter</p>
            <p className="text-xs text-slate-400 mt-1">
              Select another status filter or reset your search query.
            </p>
          </div>
        )}
      </div>

      {/* Reviewer Finding Sign-off Modal */}
      {activeFinding && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-200 max-w-lg w-full p-5 space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-900 text-base">
                Record Reviewer Finding Decision
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {activeFinding.ruleCode} — {activeFinding.ruleName}
              </p>
            </div>

            <div className="p-3 bg-slate-50 rounded-lg text-xs space-y-1">
              <span className="text-slate-500 font-semibold">Finding Evaluation:</span>
              <p className="text-slate-800">{activeFinding.explanation}</p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Reviewer Rationale / Directive
              </label>
              <textarea
                rows={3}
                value={overrideRemarks}
                onChange={(e) => setOverrideRemarks(e.target.value)}
                placeholder="State basis for acknowledgment or regulatory override..."
                className="w-full text-xs rounded-lg border border-slate-300 p-2.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setActiveFinding(null)}
                className="px-3.5 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleOverrideSubmit('OVERRIDDEN')}
                className="px-3.5 py-1.5 rounded-lg bg-amber-50 text-amber-800 border border-amber-300 text-xs font-bold hover:bg-amber-100"
              >
                Override Finding
              </button>
              <button
                type="button"
                onClick={() => handleOverrideSubmit('ACKNOWLEDGED')}
                className="px-4 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 shadow-2xs"
              >
                Acknowledge Finding
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
