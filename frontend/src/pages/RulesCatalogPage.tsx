import React, { useState, useEffect } from 'react';
import { CheckSquare, AlertCircle, ShieldCheck, Code2, Plus, Info } from 'lucide-react';
import { RegulatoryRuleItem } from '../types';
import { ApiService } from '../services/api';

export const RulesCatalogPage: React.FC = () => {
  const [rules, setRules] = useState<RegulatoryRuleItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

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

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white">Regulatory Rule Engine & Catalog</h1>
          <p className="text-xs text-slate-400">
            Deterministic AST rules evaluated against normalized extracted claims
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-slate-400 bg-obsidian-900 border border-obsidian-700 px-3 py-1.5 rounded-lg">
            Evaluation: Pure Boolean AST (No eval/exec)
          </span>
        </div>
      </div>

      {/* Regulatory Authority Notice */}
      <div className="bg-sky-950/20 border border-sky-500/30 rounded-xl p-4 text-xs text-sky-200/90 flex items-start gap-3">
        <Info className="w-5 h-5 text-sky-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <h4 className="font-semibold text-white">Strict Statutory Verification Policy</h4>
          <p className="text-slate-300 leading-relaxed text-[11px]">
            In strict compliance with statutory scrutiny guidelines, rules derived from AICTE or MCA circulars are classified as <code className="text-sky-300 font-mono">UNVERIFIED</code> until their exact clause and table are verified against an official gazette text on disk. Illustrative test scenarios are categorized as <code className="text-amber-300 font-mono">DEMO</code> and do not claim to establish legally final determinations.
          </p>
        </div>
      </div>

      {/* Rules Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {loading ? (
          <div className="col-span-2 p-12 text-center text-slate-500 font-mono text-xs">
            Loading regulatory rule AST definitions...
          </div>
        ) : (
          rules.map((r) => (
            <div
              key={r.id}
              className="bg-obsidian-900 border border-obsidian-700/80 rounded-xl p-5 space-y-3 shadow-sm hover:border-obsidian-600 transition-colors"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-emerald-400">{r.rule_code}</span>
                    <span className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${
                      r.registry_status === 'AUTHORITATIVE'
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                        : r.registry_status === 'UNVERIFIED'
                        ? 'bg-sky-500/10 text-sky-300 border border-sky-500/30'
                        : 'bg-amber-500/10 text-amber-300 border border-amber-500/30'
                    }`}>
                      {r.registry_status === 'DEMO' ? 'DEMO RULE' : r.registry_status}
                    </span>
                  </div>

                  <h3 className="text-sm font-semibold text-white">{r.title}</h3>
                </div>

                <span className="text-[11px] font-mono text-slate-500 px-2 py-1 rounded bg-obsidian-800">
                  {r.category}
                </span>
              </div>

              <p className="text-xs text-slate-300 font-sans leading-relaxed">
                {r.description}
              </p>

              {r.authority_source && (
                <div className="text-[11px] font-mono text-slate-400 pt-1 border-t border-obsidian-800 flex items-center gap-1.5">
                  <span className="text-slate-500">Source:</span>
                  <span className="text-slate-300 truncate">{r.authority_source}</span>
                </div>
              )}

              {/* AST Logic Preview */}
              {r.active_version && (
                <div className="bg-obsidian-950 p-3 rounded-lg border border-obsidian-800 text-[11px] font-mono space-y-1">
                  <div className="flex justify-between text-slate-500 text-[10px] uppercase">
                    <span>Active AST Engine: {r.active_version.version_number}</span>
                    <span>Effective: {r.active_version.effective_start_date}</span>
                  </div>
                  <pre className="text-emerald-400 overflow-x-auto whitespace-pre-wrap">
                    {JSON.stringify(r.active_version.ast_definition, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

