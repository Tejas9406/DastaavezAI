import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ArrowRight,
  Play,
  FileText,
  Building2,
  Scale,
  Sparkles,
} from 'lucide-react';
import { ApplicationItem } from '../types';
import { ApiService } from '../services/api';

interface OverviewPageProps {
  onOpenCase: (caseId: string) => void;
  onNavigateTab: (tab: string) => void;
}

export const OverviewPage: React.FC<OverviewPageProps> = ({ onOpenCase, onNavigateTab }) => {
  const [cases, setCases] = useState<ApplicationItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const data = await ApiService.listCases();
      setCases(data);
    } catch (err) {
      console.error('Failed to load overview data:', err);
    } finally {
      setLoading(false);
    }
  };

  const cleanCase = cases.find((c) => c.institution_name.toLowerCase().includes('pragati'));
  const inconsistentCase = cases.find((c) => c.institution_name.toLowerCase().includes('vanguard'));

  const totalDossiers = cases.length;
  const inScrutiny = cases.filter((c) => c.status === 'IN_SCRUTINY').length;
  const compliantCount = cases.filter((c) => c.risk_score === 0.0).length;
  const flaggedCount = cases.filter((c) => c.inconsistencies_count > 0).length;

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
      {/* Executive Hero Banner */}
      <div className="bg-white border border-gov-border rounded-xl p-6 shadow-gov relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-3xl space-y-2">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-navy-50 border border-navy-200 text-navy-800 text-xs font-semibold">
                AICTE Scrutiny Benchmark · SIH 2026
              </span>
              <span className="text-xs text-gov-text-muted font-mono">
                Challenge ID: SIH26261
              </span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-gov-text sm:text-3xl">
              Automated Document Scrutiny & Cross-Reconciliation
            </h1>

            <p className="text-sm text-gov-text-secondary leading-relaxed">
              Dastaavez AI provides automated, deterministic scrutiny for institutional approval applications.
              The system extracts claims across land title deeds, society registrations, fire safety certificates,
              and chartered accountant balance sheets, verifying compliance against official AICTE statutory rules
              with complete cryptographic audit accountability.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col gap-2 shrink-0">
            <button
              onClick={() => onNavigateTab('queue')}
              className="px-4 py-2.5 rounded-lg bg-navy-700 hover:bg-navy-800 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors shadow-gov-sm"
            >
              <FileText className="w-4 h-4" />
              <span>Review Application Queue</span>
            </button>
            <button
              onClick={() => onNavigateTab('rules')}
              className="px-4 py-2.5 rounded-lg bg-white hover:bg-gov-muted border border-gov-border text-gov-text text-xs font-semibold flex items-center justify-center gap-2 transition-colors shadow-gov-sm"
            >
              <Scale className="w-4 h-4 text-navy-700" />
              <span>View Regulatory Rules</span>
            </button>
          </div>
        </div>

        {/* Quick Launch Demonstration Cards */}
        <div className="mt-6 pt-6 border-t border-gov-border-subtle grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Demo 1: Clean Case */}
          <div className="bg-emerald-50/60 border border-emerald-200 rounded-xl p-5 flex flex-col justify-between hover:border-emerald-300 transition-all shadow-gov-sm group">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded-md bg-emerald-100 text-emerald-800 text-xs font-bold font-mono flex items-center gap-1.5 border border-emerald-300">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                  <span>DEMO CASE 1 · 100% COMPLIANT</span>
                </span>
                <span className="text-xs font-mono font-semibold text-emerald-800 bg-white px-2 py-0.5 rounded border border-emerald-200">
                  Risk Score: 0.0
                </span>
              </div>

              <h3 className="text-base font-bold text-gov-text group-hover:text-emerald-900 transition-colors">
                Pragati Technical Campus (Pune)
              </h3>

              <p className="text-xs text-gov-text-secondary leading-relaxed">
                Contiguous 4.50 Acre registered title deed, perfectly matching registered educational society, valid fire safety NOC (2025), and audited liquid reserve exceeding statutory AICTE norms.
              </p>
            </div>

            <div className="pt-4 mt-2">
              <button
                onClick={() => cleanCase && onOpenCase(cleanCase.id)}
                className="w-full px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors shadow-gov-sm"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Launch Compliant Demonstration Scrutiny</span>
              </button>
            </div>
          </div>

          {/* Demo 2: Inconsistent Case */}
          <div className="bg-rose-50/60 border border-rose-200 rounded-xl p-5 flex flex-col justify-between hover:border-rose-300 transition-all shadow-gov-sm group">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded-md bg-rose-100 text-rose-800 text-xs font-bold font-mono flex items-center gap-1.5 border border-rose-300">
                  <AlertTriangle className="w-3.5 h-3.5 text-rose-700" />
                  <span>DEMO CASE 2 · DISCREPANCIES DETECTED</span>
                </span>
                <span className="text-xs font-mono font-semibold text-rose-800 bg-white px-2 py-0.5 rounded border border-rose-200">
                  Risk Score: 100.0
                </span>
              </div>

              <h3 className="text-base font-bold text-gov-text group-hover:text-rose-900 transition-colors">
                Vanguard Institute of Engineering (Nagpur)
              </h3>

              <p className="text-xs text-gov-text-secondary leading-relaxed">
                Critical land deficit (2.50 vs 4.00 Acres required), cross-document applicant entity mismatch (Trust vs Society), expired fire NOC (March 2024), and reserve fund deficit.
              </p>
            </div>

            <div className="pt-4 mt-2">
              <button
                onClick={() => inconsistentCase && onOpenCase(inconsistentCase.id)}
                className="w-full px-4 py-2 rounded-lg bg-rose-700 hover:bg-rose-800 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors shadow-gov-sm"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Launch Discrepancy Scrutiny & Review Findings</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white border border-gov-border rounded-xl p-4 shadow-gov-sm">
          <span className="text-gov-text-secondary text-xs font-medium block">
            Total Dossiers Ingested
          </span>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-2xl font-bold font-mono text-gov-text">{totalDossiers}</span>
            <span className="text-xs text-gov-text-muted">Applications</span>
          </div>
          <span className="text-[11px] text-gov-text-muted mt-1 block">Active regulatory queue</span>
        </div>

        <div className="bg-white border border-gov-border rounded-xl p-4 shadow-gov-sm">
          <span className="text-gov-text-secondary text-xs font-medium block">
            Pending Scrutiny
          </span>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-2xl font-bold font-mono text-amber-700">{inScrutiny}</span>
            <span className="text-xs text-amber-600 font-medium">Under Review</span>
          </div>
          <span className="text-[11px] text-gov-text-muted mt-1 block">Awaiting final determination</span>
        </div>

        <div className="bg-white border border-gov-border rounded-xl p-4 shadow-gov-sm">
          <span className="text-gov-text-secondary text-xs font-medium block">
            Verified Compliant
          </span>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-2xl font-bold font-mono text-teal-700">{compliantCount}</span>
            <span className="text-xs text-teal-600 font-medium">0 Defects</span>
          </div>
          <span className="text-[11px] text-gov-text-muted mt-1 block">All statutory thresholds met</span>
        </div>

        <div className="bg-white border border-gov-border rounded-xl p-4 shadow-gov-sm">
          <span className="text-gov-text-secondary text-xs font-medium block">
            Discrepancies Flagged
          </span>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-2xl font-bold font-mono text-rose-700">{flaggedCount}</span>
            <span className="text-xs text-rose-600 font-medium">Defects Found</span>
          </div>
          <span className="text-[11px] text-gov-text-muted mt-1 block">Cross-document mismatches</span>
        </div>
      </div>

      {/* Institutional Application Queue Preview */}
      <div className="bg-white border border-gov-border rounded-xl overflow-hidden shadow-gov">
        <div className="px-6 py-4 border-b border-gov-border flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-gov-text">Institutional Scrutiny Queue</h2>
            <p className="text-xs text-gov-text-secondary">
              Select an application to launch the split-screen evidence workspace
            </p>
          </div>
          <button
            onClick={() => onNavigateTab('queue')}
            className="text-xs font-semibold text-navy-700 hover:text-navy-900 flex items-center gap-1.5 transition-colors"
          >
            <span>View Full Registry</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="divide-y divide-gov-border-subtle">
          {loading ? (
            <div className="p-12 text-center text-gov-text-muted text-xs font-mono">
              Loading institutional dossiers...
            </div>
          ) : cases.length === 0 ? (
            <div className="p-12 text-center text-gov-text-muted text-xs">
              No applications currently registered.
            </div>
          ) : (
            cases.map((c) => (
              <div
                key={c.id}
                onClick={() => onOpenCase(c.id)}
                className="p-4 hover:bg-gov-card-subtle cursor-pointer flex items-center justify-between transition-colors group"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-navy-700 px-2 py-0.5 rounded bg-navy-50 border border-navy-200">
                      {c.case_number}
                    </span>
                    <span className="text-gov-border">•</span>
                    <span className="text-sm font-semibold text-gov-text group-hover:text-navy-800 transition-colors">
                      {c.institution_name}
                    </span>
                    <span
                      className={`text-[10px] font-mono px-2 py-0.5 rounded font-semibold ${
                        c.status === 'APPROVED'
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                          : c.status === 'DEFICIENCY_NOTICED'
                          ? 'bg-rose-50 text-rose-800 border border-rose-200'
                          : 'bg-amber-50 text-amber-800 border border-amber-200'
                      }`}
                    >
                      {c.status}
                    </span>
                  </div>
                  <div className="text-xs text-gov-text-secondary flex items-center gap-3">
                    <span>{c.application_type}</span>
                    <span>•</span>
                    <span>{c.document_count} Documents Attached</span>
                    <span>•</span>
                    <span className="font-mono text-[11px]">Submitted {c.submitted_at?.split('T')[0]}</span>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <span
                      className={`text-xs font-mono px-2.5 py-0.5 rounded font-bold ${
                        c.risk_score > 50
                          ? 'bg-rose-100 text-rose-800 border border-rose-300'
                          : c.risk_score > 0
                          ? 'bg-amber-100 text-amber-800 border border-amber-300'
                          : 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                      }`}
                    >
                      Risk: {c.risk_score.toFixed(1)}
                    </span>
                    <div className="text-[11px] text-gov-text-muted mt-0.5">
                      {c.inconsistencies_count === 0
                        ? '0 Discrepancies'
                        : `${c.inconsistencies_count} Discrepanc${c.inconsistencies_count > 1 ? 'ies' : 'y'}`}
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-gov-text-muted group-hover:text-navy-700 group-hover:translate-x-0.5 transition-all" />
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
