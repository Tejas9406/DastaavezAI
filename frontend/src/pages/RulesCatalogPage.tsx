import React, { useState, useEffect } from 'react';
import {
  Scale,
  AlertCircle,
  ShieldCheck,
  Code2,
  ChevronDown,
  ChevronUp,
  Info,
  CheckCircle2,
  BookOpen,
} from 'lucide-react';
import { RegulatoryRuleItem } from '../types';
import { ApiService } from '../services/api';

export const RulesCatalogPage: React.FC = () => {
  const [rules, setRules] = useState<RegulatoryRuleItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [expandedRuleIds, setExpandedRuleIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    loadRules();
  }, []);

  const loadRules = async () => {
    setLoading(true);
    try {
      const data = await ApiService.listRules();
      setRules(data);
    } catch (err) {
      console.error('Failed to load rules:', err);
    } finally {
      setLoading(false);
    }
  };

  const toggleExpand = (id: string) => {
    setExpandedRuleIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-gov-text">Regulatory Rule Engine & Catalog</h1>
          <p className="text-xs text-gov-text-secondary mt-0.5">
            Deterministic AST rule policies evaluated against normalized extracted claims without code execution risks
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-mono font-medium text-navy-800 bg-navy-50 border border-navy-200 px-3 py-1.5 rounded-lg shadow-gov-sm">
            Engine: Pure Boolean AST (Zero eval / Zero exec)
          </span>
        </div>
      </div>

      {/* Statutory Authority Notice */}
      <div className="bg-sky-50 border border-sky-200 rounded-xl p-5 text-xs text-sky-900 flex items-start gap-3.5 shadow-gov-sm">
        <Info className="w-5 h-5 text-sky-700 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <h4 className="font-bold text-sky-950">Statutory Verification Standard</h4>
          <p className="text-sky-800 leading-relaxed text-xs">
            In strict compliance with regulatory governance standards, rules derived from AICTE circulars
            are designated <strong className="font-mono text-sky-950">AUTHORITATIVE</strong> only after their exact chapter, table, and gazette notice are verified against official primary sources. Rules pending Gazette corroboration remain in <strong className="font-mono text-sky-950">UNVERIFIED</strong> status. Scenarios intended for testing are labeled <strong className="font-mono text-sky-950">DEMO RULE</strong> and do not represent binding legal determinations.
          </p>
        </div>
      </div>

      {/* Rules Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {loading ? (
          <div className="col-span-2 p-16 text-center text-gov-text-muted font-mono text-xs">
            Loading regulatory rule AST definitions...
          </div>
        ) : (
          rules.map((r) => {
            const isExpanded = !!expandedRuleIds[r.id];
            const isAuth = r.registry_status === 'AUTHORITATIVE';
            const isUnverified = r.registry_status === 'UNVERIFIED';

            return (
              <div
                key={r.id}
                className="bg-white border border-gov-border rounded-xl p-5 space-y-3.5 shadow-gov-sm hover:border-navy-300 transition-all flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-navy-800 px-2 py-0.5 rounded bg-navy-50 border border-navy-200">
                          {r.rule_code}
                        </span>
                        <span
                          className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${
                            isAuth
                              ? 'bg-emerald-50 text-emerald-800 border border-emerald-300'
                              : isUnverified
                              ? 'bg-sky-50 text-sky-800 border border-sky-300'
                              : 'bg-amber-50 text-amber-800 border border-amber-300'
                          }`}
                        >
                          {r.registry_status === 'DEMO' ? 'DEMO RULE' : r.registry_status}
                        </span>
                      </div>

                      <h3 className="text-sm font-bold text-gov-text">{r.title}</h3>
                    </div>

                    <span className="text-[11px] font-medium text-gov-text-muted px-2.5 py-1 rounded-md bg-gov-muted whitespace-nowrap">
                      {r.category}
                    </span>
                  </div>

                  <p className="text-xs text-gov-text-secondary leading-relaxed">
                    {r.description}
                  </p>

                  {r.authority_source && (
                    <div className="text-[11px] font-medium text-gov-text-secondary pt-2 border-t border-gov-border flex items-center gap-1.5">
                      <BookOpen className="w-3.5 h-3.5 text-navy-600 shrink-0" />
                      <span className="font-bold text-gov-text">Authority:</span>
                      <span className="truncate text-gov-text-secondary">{r.authority_source}</span>
                    </div>
                  )}
                </div>

                {/* AST Logic Preview (Expandable) */}
                {r.active_version && (
                  <div className="pt-2">
                    <button
                      onClick={() => toggleExpand(r.id)}
                      className="text-xs font-semibold text-navy-700 hover:text-navy-900 flex items-center gap-1 transition-colors"
                    >
                      <Code2 className="w-3.5 h-3.5" />
                      <span>
                        {isExpanded ? 'Hide AST Engine Definition' : 'View AST Engine Definition'}
                      </span>
                      {isExpanded ? (
                        <ChevronUp className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" />
                      )}
                    </button>

                    {isExpanded && (
                      <div className="mt-2 bg-slate-50 p-3 rounded-lg border border-slate-200 text-[11px] font-mono space-y-1.5 shadow-inner">
                        <div className="flex justify-between text-slate-500 text-[10px] uppercase font-bold">
                          <span>AST Version: {r.active_version.version_number}</span>
                          <span>Effective: {r.active_version.effective_start_date}</span>
                        </div>
                        <pre className="text-slate-800 overflow-x-auto whitespace-pre-wrap leading-tight max-h-48">
                          {JSON.stringify(r.active_version.ast_definition, null, 2)}
                        </pre>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
