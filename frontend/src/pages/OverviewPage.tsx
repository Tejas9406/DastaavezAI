import React, { useState, useEffect } from 'react';
import { ShieldAlert, CheckCircle2, Clock, AlertTriangle, ArrowRight, Play, FileText, CheckSquare, History } from 'lucide-react';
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
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      {/* Hero / Executive Header */}
      <div className="bg-gradient-to-r from-obsidian-900 via-obsidian-850 to-obsidian-900 border border-obsidian-700/80 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-96 bg-emerald-500/5 blur-3xl pointer-events-none" />

        <div className="max-w-3xl space-y-2">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono font-medium">
              SIH 2026 · Challenge SIH26261
            </span>
            <span className="text-xs text-slate-500 font-mono">Evidence-to-Decision Scrutiny Engine</span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Regulatory Intelligence & Compliance Workbench
          </h1>

          <p className="text-sm text-slate-400 leading-relaxed">
            Eliminate compliance blindspots across multi-page institutional approval filings. Dastaavez AI deterministic engines cross-reconcile claims across legal deeds, statutory affidavits, and financial statements with cryptographic audit accountability.
          </p>
        </div>

        {/* Quick Launch Cards for Judges */}
        <div className="mt-6 pt-6 border-t border-obsidian-700/60 grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Card 1: Clean Case */}
          <div className="bg-obsidian-950/70 border border-emerald-500/30 rounded-xl p-4 flex flex-col justify-between hover:border-emerald-500/60 transition-all group shadow-sm">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 font-mono text-[11px] font-semibold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>DEMO CASE 1: 100% COMPLIANT</span>
                </span>
                <span className="text-xs font-mono text-slate-500">Risk Score: 0.0</span>
              </div>
              <h3 className="text-sm font-semibold text-white group-hover:text-emerald-300 transition-colors">
                Pragati Technical Campus (Pune)
              </h3>
              <p className="text-xs text-slate-400 mt-1 line-clamp-2">
                Contiguous 4.50 Acre registered land deed, matching society registration, valid fire safety NOC (2025), and audited solvency reserve exceeding statutory minimums.
              </p>
            </div>

            <button
              onClick={() => cleanCase && onOpenCase(cleanCase.id)}
              className="mt-4 px-3 py-1.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600 text-emerald-300 hover:text-white border border-emerald-500/40 text-xs font-medium flex items-center justify-center gap-2 transition-all"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Launch Clean Case Scrutiny</span>
            </button>
          </div>

          {/* Card 2: Inconsistent Case */}
          <div className="bg-obsidian-950/70 border border-rose-500/30 rounded-xl p-4 flex flex-col justify-between hover:border-rose-500/60 transition-all group shadow-sm">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="px-2 py-0.5 rounded bg-rose-500/10 text-rose-400 font-mono text-[11px] font-semibold flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>DEMO CASE 2: CONTRADICTIONS DETECTED</span>
                </span>
                <span className="text-xs font-mono text-rose-400">Risk Score: 100.0</span>
              </div>
              <h3 className="text-sm font-semibold text-white group-hover:text-rose-300 transition-colors">
                Vanguard Institute of Engineering (Nagpur)
              </h3>
              <p className="text-xs text-slate-400 mt-1 line-clamp-2">
                Deliberate land deficit (2.50 vs 4.00 Acres required), cross-document entity mismatch (Trust vs Society), expired fire NOC (March 2024), and reserve fund shortfall.
              </p>
            </div>

            <button
              onClick={() => inconsistentCase && onOpenCase(inconsistentCase.id)}
              className="mt-4 px-3 py-1.5 rounded-lg bg-rose-600/20 hover:bg-rose-600 text-rose-300 hover:text-white border border-rose-500/40 text-xs font-medium flex items-center justify-center gap-2 transition-all"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Launch Discrepancy Scrutiny</span>
            </button>
          </div>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-obsidian-900 border border-obsidian-700/80 rounded-xl p-4 shadow-sm">
          <span className="text-slate-400 text-xs font-medium block">Total Dossiers Ingested</span>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-2xl font-bold font-mono text-white">{totalDossiers}</span>
            <span className="text-xs text-slate-500">Active</span>
          </div>
        </div>

        <div className="bg-obsidian-900 border border-obsidian-700/80 rounded-xl p-4 shadow-sm">
          <span className="text-slate-400 text-xs font-medium block">Under Scrutiny</span>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-2xl font-bold font-mono text-amber-400">{inScrutiny}</span>
            <span className="text-xs text-slate-500">Pending Review</span>
          </div>
        </div>

        <div className="bg-obsidian-900 border border-obsidian-700/80 rounded-xl p-4 shadow-sm">
          <span className="text-slate-400 text-xs font-medium block">Verified Compliant</span>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-2xl font-bold font-mono text-emerald-400">{compliantCount}</span>
            <span className="text-xs text-slate-500">0 Defects</span>
          </div>
        </div>

        <div className="bg-obsidian-900 border border-obsidian-700/80 rounded-xl p-4 shadow-sm">
          <span className="text-slate-400 text-xs font-medium block">Discrepancies Flagged</span>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-2xl font-bold font-mono text-rose-400">{flaggedCount}</span>
            <span className="text-xs text-slate-500">Action Required</span>
          </div>
        </div>
      </div>

      {/* Quick Access Table */}
      <div className="bg-obsidian-900 border border-obsidian-700/80 rounded-xl overflow-hidden shadow-sm">
        <div className="px-5 py-3.5 border-b border-obsidian-700 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-white">Institutional Application Queue</h2>
            <p className="text-xs text-slate-400">Select any dossier to open the split-screen scrutiny workstation</p>
          </div>
          <button
            onClick={() => onNavigateTab('queue')}
            className="text-xs font-medium text-emerald-400 hover:text-emerald-300 flex items-center gap-1"
          >
            <span>View Full Queue</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="divide-y divide-obsidian-800">
          {cases.map((c) => (
            <div
              key={c.id}
              onClick={() => onOpenCase(c.id)}
              className="p-4 hover:bg-obsidian-800/60 cursor-pointer flex items-center justify-between transition-colors"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs text-emerald-400 font-medium">{c.case_number}</span>
                  <span className="text-xs text-slate-500">•</span>
                  <span className="text-xs font-medium text-white">{c.institution_name}</span>
                </div>
                <div className="text-[11px] text-slate-400 font-mono">
                  {c.document_count} Documents Attached • Submitted {c.submitted_at?.split('T')[0]}
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="text-right">
                  <span className={`text-xs font-mono px-2 py-0.5 rounded font-semibold ${
                    c.risk_score > 50
                      ? 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
                      : c.risk_score > 0
                      ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                      : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                  }`}>
                    Risk: {c.risk_score}
                  </span>
                  <div className="text-[10px] text-slate-500 font-mono mt-0.5">
                    {c.inconsistencies_count} Anomalies
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-600" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

