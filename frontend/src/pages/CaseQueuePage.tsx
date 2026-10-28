import React, { useState, useEffect } from 'react';
import {
  FileSpreadsheet,
  Filter,
  Plus,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Search,
  Building2,
  FileText,
  X,
} from 'lucide-react';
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
  const [searchTerm, setSearchTerm] = useState<string>('');

  // Intake Modal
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

  const filteredCases = cases.filter((c) => {
    if (!searchTerm.trim()) return true;
    const q = searchTerm.toLowerCase();
    return (
      c.institution_name.toLowerCase().includes(q) ||
      c.case_number.toLowerCase().includes(q) ||
      c.application_type.toLowerCase().includes(q)
    );
  });

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-gov-text">Institutional Scrutiny Queue</h1>
          <p className="text-xs text-gov-text-secondary mt-0.5">
            Registry of institutional affiliation applications, compliance status, and discrepancy counts
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2 rounded-lg bg-navy-700 hover:bg-navy-800 text-white text-xs font-semibold flex items-center gap-2 self-start transition-colors shadow-gov-sm"
        >
          <Plus className="w-4 h-4" />
          <span>Intake New Application</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white border border-gov-border rounded-xl p-4 shadow-gov-sm flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-gov-text-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by institution name, dossier reference, or category..."
            className="w-full pl-9 pr-4 py-2 bg-gov-card-subtle border border-gov-border rounded-lg text-xs text-gov-text placeholder-gov-text-muted focus:outline-none focus:ring-1 focus:ring-navy-500 focus:border-navy-500"
          />
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-xs text-gov-text-secondary">
            <Filter className="w-3.5 h-3.5 text-navy-600" />
            <span className="font-medium">Filter by:</span>
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-white border border-gov-border rounded-md px-3 py-1.5 text-xs text-gov-text focus:outline-none focus:ring-1 focus:ring-navy-500 shadow-gov-sm"
          >
            <option value="">All Scrutiny Statuses</option>
            <option value="SUBMITTED">SUBMITTED</option>
            <option value="IN_SCRUTINY">IN_SCRUTINY</option>
            <option value="APPROVED">APPROVED</option>
            <option value="DEFICIENCY_NOTICED">DEFICIENCY_NOTICED</option>
          </select>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="bg-white border border-gov-border rounded-md px-3 py-1.5 text-xs text-gov-text focus:outline-none focus:ring-1 focus:ring-navy-500 shadow-gov-sm"
          >
            <option value="">All Priorities</option>
            <option value="CRITICAL">CRITICAL</option>
            <option value="HIGH">HIGH</option>
            <option value="MEDIUM">MEDIUM</option>
            <option value="LOW">LOW</option>
          </select>
        </div>
      </div>

      {/* Main Table / Registry */}
      <div className="bg-white border border-gov-border rounded-xl overflow-hidden shadow-gov">
        <div className="px-6 py-3.5 bg-gov-card-subtle border-b border-gov-border flex items-center justify-between text-xs text-gov-text-secondary">
          <span className="font-semibold text-gov-text">
            {filteredCases.length} Application{filteredCases.length !== 1 ? 's' : ''} in Queue
          </span>
          <span className="text-[11px] font-mono">Deterministic AICTE Rule Verification</span>
        </div>

        {loading ? (
          <div className="p-16 text-center text-gov-text-muted text-xs font-mono">
            Loading institutional application queue...
          </div>
        ) : filteredCases.length === 0 ? (
          <div className="p-16 text-center text-gov-text-muted text-xs">
            No application dossiers match the search or filter criteria.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gov-border bg-gov-card-subtle text-[11px] font-bold uppercase tracking-wider text-gov-text-muted">
                  <th className="py-3 px-6">Dossier Reference</th>
                  <th className="py-3 px-6">Institution Details</th>
                  <th className="py-3 px-4">Documents</th>
                  <th className="py-3 px-4">Scrutiny Status</th>
                  <th className="py-3 px-4">Risk Metric</th>
                  <th className="py-3 px-4">Submission Date</th>
                  <th className="py-3 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gov-border-subtle text-xs">
                {filteredCases.map((c) => (
                  <tr
                    key={c.id}
                    onClick={() => onOpenCase(c.id)}
                    className="hover:bg-gov-card-subtle cursor-pointer transition-colors group"
                  >
                    <td className="py-4 px-6 whitespace-nowrap">
                      <span className="font-mono text-xs font-bold text-navy-700 px-2 py-0.5 rounded bg-navy-50 border border-navy-200">
                        {c.case_number}
                      </span>
                    </td>

                    <td className="py-4 px-6">
                      <div className="font-semibold text-gov-text group-hover:text-navy-800 transition-colors">
                        {c.institution_name}
                      </div>
                      <div className="text-[11px] text-gov-text-secondary mt-0.5">
                        {c.application_type}
                      </div>
                    </td>

                    <td className="py-4 px-4 whitespace-nowrap">
                      <div className="flex items-center gap-1.5 text-gov-text-secondary">
                        <FileText className="w-3.5 h-3.5 text-navy-600" />
                        <span>{c.document_count} files</span>
                      </div>
                    </td>

                    <td className="py-4 px-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1 text-[11px] font-mono px-2 py-0.5 rounded font-semibold ${
                          c.status === 'APPROVED'
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-300'
                            : c.status === 'DEFICIENCY_NOTICED'
                            ? 'bg-rose-50 text-rose-800 border border-rose-300'
                            : 'bg-amber-50 text-amber-800 border border-amber-300'
                        }`}
                      >
                        {c.status === 'APPROVED' ? (
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        ) : c.status === 'DEFICIENCY_NOTICED' ? (
                          <AlertTriangle className="w-3 h-3 text-rose-600" />
                        ) : (
                          <Clock className="w-3 h-3 text-amber-600" />
                        )}
                        <span>{c.status}</span>
                      </span>
                    </td>

                    <td className="py-4 px-4 whitespace-nowrap">
                      <div>
                        <span
                          className={`font-mono text-xs font-bold px-2 py-0.5 rounded ${
                            c.risk_score > 50
                              ? 'bg-rose-100 text-rose-800 border border-rose-200'
                              : c.risk_score > 0
                              ? 'bg-amber-100 text-amber-800 border border-amber-200'
                              : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                          }`}
                        >
                          {c.risk_score.toFixed(1)} / 100
                        </span>
                        <div className="text-[10px] text-gov-text-muted mt-0.5">
                          {c.inconsistencies_count === 0
                            ? '0 defects'
                            : `${c.inconsistencies_count} discrepancy`}
                        </div>
                      </div>
                    </td>

                    <td className="py-4 px-4 whitespace-nowrap font-mono text-[11px] text-gov-text-secondary">
                      {c.submitted_at?.split('T')[0]}
                    </td>

                    <td className="py-4 px-6 whitespace-nowrap text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenCase(c.id);
                        }}
                        className="px-3 py-1.5 rounded-md bg-navy-50 hover:bg-navy-700 text-navy-700 hover:text-white border border-navy-200 text-xs font-medium inline-flex items-center gap-1.5 transition-colors shadow-gov-sm"
                      >
                        <span>Open Workspace</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Intake Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/40 backdrop-blur-sm">
          <div className="w-full max-w-lg bg-white border border-gov-border rounded-xl shadow-gov-lg overflow-hidden flex flex-col">
            <div className="px-6 py-4 border-b border-gov-border flex items-center justify-between bg-gov-card-subtle">
              <div className="flex items-center gap-2.5">
                <Building2 className="w-5 h-5 text-navy-700" />
                <div>
                  <h3 className="text-sm font-bold text-gov-text">Intake New Application Dossier</h3>
                  <p className="text-[11px] text-gov-text-secondary">
                    Create an institutional submission for automated document scrutiny
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-gov-text-muted hover:text-gov-text p-1 rounded-md"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateCase} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block text-xs font-semibold text-gov-text mb-1.5">
                  Institution Legal Name <span className="text-rose-600">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Pune Institute of Advanced Technology"
                  className="w-full bg-white border border-gov-border rounded-lg p-2.5 text-xs text-gov-text placeholder-gov-text-muted focus:outline-none focus:ring-1 focus:ring-navy-500 focus:border-navy-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gov-text mb-1.5">
                  Scrutiny Approval Category
                </label>
                <select
                  value={newType}
                  onChange={(e) => setNewType(e.target.value)}
                  className="w-full bg-white border border-gov-border rounded-lg p-2.5 text-xs text-gov-text focus:outline-none focus:ring-1 focus:ring-navy-500 focus:border-navy-500"
                >
                  <option value="Technical Degree Institution Approval">
                    Technical Degree Institution Approval (AICTE Chapter I)
                  </option>
                  <option value="Polytechnic Diploma Affiliation">
                    Polytechnic Diploma Affiliation (AICTE Chapter II)
                  </option>
                  <option value="Autonomous University Extension">
                    Autonomous University Extension
                  </option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gov-text mb-1.5">
                  Scrutiny Review Priority
                </label>
                <select
                  value={newPriority}
                  onChange={(e) => setNewPriority(e.target.value)}
                  className="w-full bg-white border border-gov-border rounded-lg p-2.5 text-xs text-gov-text focus:outline-none focus:ring-1 focus:ring-navy-500 focus:border-navy-500"
                >
                  <option value="HIGH">HIGH (Standard Directorate Scrutiny)</option>
                  <option value="CRITICAL">CRITICAL (Court/Appellate Mandate)</option>
                  <option value="MEDIUM">MEDIUM (Regular Queue)</option>
                  <option value="LOW">LOW</option>
                </select>
              </div>

              <div className="pt-4 border-t border-gov-border flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-lg text-xs font-medium text-gov-text-secondary hover:text-gov-text hover:bg-gov-muted transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting || !newName.trim()}
                  className="px-4 py-2 rounded-lg bg-navy-700 hover:bg-navy-800 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-semibold text-white transition-colors shadow-gov-sm"
                >
                  {submitting ? 'Registering...' : 'Register Application & Open Workspace'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
