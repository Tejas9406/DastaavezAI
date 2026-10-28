import React, { useState, useEffect } from 'react';
import { FileText, Filter, Plus, ArrowRight, CheckCircle2, AlertTriangle, ShieldCheck } from 'lucide-react';
import { ApplicationItem } from '../types';
import { ApiService } from '../services/api';

interface CaseQueuePageProps {
  onOpenCase: (caseId: string) => void;
}

export const CaseQueuePage: React.FC<CaseQueuePageProps> = ({ onOpenCase }) => {
  const [cases, setCases] = useState<ApplicationItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [priorityFilter, setPriorityFilter] = useState<string>('');

  // Create Case Modal
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [newName, setNewName] = useState<string>('');
  const [newType, setNewType] = useState<string>('Technical Degree Institution Approval');
  const [newPriority, setNewPriority] = useState<string>('HIGH');
  const [submitting, setSubmitting] = useState<boolean>(false);

  useEffect(() => {
    loadCases();
  }, [statusFilter, priorityFilter]);

  const loadCases = async () => {
    setLoading(true);
    try {
      const data = await ApiService.listCases(statusFilter || undefined, priorityFilter || undefined);
      setCases(data);
    } catch (err) {
      console.error('Failed to load queue:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    setSubmitting(true);
    try {
      const res = await ApiService.createCase(newName.trim(), newType, newPriority);
      setIsModalOpen(false);
      setNewName('');
      await loadCases();
      onOpenCase(res.id);
    } catch (err) {
      console.error('Failed to create application:', err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white">Regulatory Scrutiny Queue</h1>
          <p className="text-xs text-slate-400">Manage and audit institutional affiliation applications</p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium flex items-center gap-2 self-start transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" />
          <span>Intake New Application</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-obsidian-900 border border-obsidian-700/80 rounded-xl p-3 flex flex-wrap items-center gap-3 text-xs">
        <div className="flex items-center gap-2 text-slate-400">
          <Filter className="w-3.5 h-3.5" />
          <span>Filters:</span>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="bg-obsidian-800 border border-obsidian-700 rounded-md px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-emerald-500 font-mono"
        >
          <option value="">All Statuses</option>
          <option value="SUBMITTED">SUBMITTED</option>
          <option value="IN_SCRUTINY">IN_SCRUTINY</option>
          <option value="APPROVED">APPROVED</option>
          <option value="DEFICIENCY_NOTICED">DEFICIENCY_NOTICED</option>
        </select>

        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          className="bg-obsidian-800 border border-obsidian-700 rounded-md px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-emerald-500 font-mono"
        >
          <option value="">All Priorities</option>
          <option value="CRITICAL">CRITICAL</option>
          <option value="HIGH">HIGH</option>
          <option value="MEDIUM">MEDIUM</option>
          <option value="LOW">LOW</option>
        </select>
      </div>

      {/* Cases List */}
      <div className="bg-obsidian-900 border border-obsidian-700/80 rounded-xl overflow-hidden shadow-sm">
        {loading ? (
          <div className="p-12 text-center text-slate-500 text-xs font-mono">
            Loading application dossiers...
          </div>
        ) : cases.length === 0 ? (
          <div className="p-12 text-center text-slate-500 text-xs">
            No applications match the current filter criteria.
          </div>
        ) : (
          <div className="divide-y divide-obsidian-800">
            {cases.map((c) => (
              <div
                key={c.id}
                onClick={() => onOpenCase(c.id)}
                className="p-4 hover:bg-obsidian-800/60 cursor-pointer flex items-center justify-between transition-colors"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-emerald-400 font-bold">{c.case_number}</span>
                    <span className="text-slate-600">•</span>
                    <span className="text-xs font-semibold text-white">{c.institution_name}</span>
                    <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded font-semibold ${
                      c.status === 'APPROVED'
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                        : c.status === 'DEFICIENCY_NOTICED'
                        ? 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
                        : 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                    }`}>
                      {c.status}
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-400 font-mono">
                    {c.application_type} • {c.document_count} Documents Attached • Submitted {c.submitted_at?.split('T')[0]}
                  </p>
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
                      Risk Score: {c.risk_score}
                    </span>
                    <div className="text-[10px] text-slate-500 font-mono mt-0.5">
                      {c.inconsistencies_count} Anomalies Detected
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-600" />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* New Case Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-md bg-obsidian-900 border border-obsidian-700 rounded-xl p-5 shadow-2xl space-y-4">
            <h3 className="text-sm font-semibold text-white">Intake New Application Dossier</h3>

            <form onSubmit={handleCreateCase} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 mb-1">Institution Legal Name</label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Pune Institute of Advanced Technology"
                  className="w-full bg-obsidian-950 border border-obsidian-700 rounded-md p-2 text-slate-200 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1">Application Scrutiny Category</label>
                <select
                  value={newType}
                  onChange={(e) => setNewType(e.target.value)}
                  className="w-full bg-obsidian-950 border border-obsidian-700 rounded-md p-2 text-slate-200 focus:outline-none focus:border-emerald-500"
                >
                  <option value="Technical Degree Institution Approval">Technical Degree Institution Approval</option>
                  <option value="Polytechnic Diploma Affiliation">Polytechnic Diploma Affiliation</option>
                  <option value="Autonomous University Extension">Autonomous University Extension</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-300 mb-1">Scrutiny Priority</label>
                <select
                  value={newPriority}
                  onChange={(e) => setNewPriority(e.target.value)}
                  className="w-full bg-obsidian-950 border border-obsidian-700 rounded-md p-2 text-slate-200 focus:outline-none focus:border-emerald-500"
                >
                  <option value="HIGH">HIGH (Executive Priority)</option>
                  <option value="MEDIUM">MEDIUM (Standard Turnaround)</option>
                  <option value="LOW">LOW</option>
                </select>
              </div>

              <div className="pt-3 border-t border-obsidian-800 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-3 py-1.5 rounded text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting || !newName.trim()}
                  className="px-4 py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-medium disabled:opacity-40"
                >
                  {submitting ? 'Creating...' : 'Create & Open'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

