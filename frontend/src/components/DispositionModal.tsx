import React, { useState } from 'react';
import { ShieldCheck, AlertCircle, X, CheckCircle, FileQuestion, Ban } from 'lucide-react';
import { ApiService } from '../services/api';

interface DispositionModalProps {
  isOpen: boolean;
  onClose: () => void;
  caseId: string;
  targetType: 'APPLICATION' | 'FINDING';
  targetId: string;
  targetSummary: string;
  onSuccess: () => void;
}

export const DispositionModal: React.FC<DispositionModalProps> = ({
  isOpen,
  onClose,
  caseId,
  targetType,
  targetId,
  targetSummary,
  onSuccess,
}) => {
  const [decision, setDecision] = useState<string>('CLARIFICATION_REQUESTED');
  const [notes, setNotes] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!notes.trim() || notes.trim().length < 5) {
      setErrorMsg('Mandatory justification notes must be at least 5 characters long.');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      await ApiService.recordDisposition(caseId, targetType, targetId, decision, notes.trim());
      onSuccess();
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to record disposition.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-lg bg-obsidian-900 border border-obsidian-700 rounded-xl shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-5 py-4 border-b border-obsidian-700 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            <div>
              <h3 className="text-sm font-semibold text-white">Record Human Reviewer Disposition</h3>
              <p className="text-[11px] text-slate-400">Formal regulatory adjudication recorded to audit chain</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1 rounded-md">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {errorMsg && (
            <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="bg-obsidian-950/60 p-3 rounded-lg border border-obsidian-800 text-xs">
            <span className="text-slate-500 uppercase font-mono text-[10px] block">Target Item</span>
            <span className="font-medium text-slate-200">{targetSummary}</span>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Regulatory Determination</label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setDecision('CLARIFICATION_REQUESTED')}
                className={`p-2.5 rounded-lg border text-xs font-medium flex flex-col items-center gap-1.5 transition-colors ${
                  decision === 'CLARIFICATION_REQUESTED'
                    ? 'bg-amber-500/10 border-amber-500/50 text-amber-300'
                    : 'bg-obsidian-800 border-obsidian-700 text-slate-400 hover:bg-obsidian-750'
                }`}
              >
                <FileQuestion className="w-4 h-4" />
                <span>Request Info</span>
              </button>

              <button
                type="button"
                onClick={() => setDecision('APPROVED')}
                className={`p-2.5 rounded-lg border text-xs font-medium flex flex-col items-center gap-1.5 transition-colors ${
                  decision === 'APPROVED'
                    ? 'bg-emerald-500/10 border-emerald-500/50 text-emerald-300'
                    : 'bg-obsidian-800 border-obsidian-700 text-slate-400 hover:bg-obsidian-750'
                }`}
              >
                <CheckCircle className="w-4 h-4" />
                <span>Approve / Pass</span>
              </button>

              <button
                type="button"
                onClick={() => setDecision('REJECTED')}
                className={`p-2.5 rounded-lg border text-xs font-medium flex flex-col items-center gap-1.5 transition-colors ${
                  decision === 'REJECTED'
                    ? 'bg-rose-500/10 border-rose-500/50 text-rose-300'
                    : 'bg-obsidian-800 border-obsidian-700 text-slate-400 hover:bg-obsidian-750'
                }`}
              >
                <Ban className="w-4 h-4" />
                <span>Issue Defect</span>
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Mandatory Scrutiny Rationale <span className="text-rose-400">*</span>
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="State the statutory reasoning, document citations, or clauses supporting this decision..."
              rows={4}
              className="w-full bg-obsidian-950 border border-obsidian-700 rounded-lg p-3 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-emerald-500 font-mono resize-none"
            />
            <p className="text-[10px] text-slate-500 mt-1 font-mono">
              All decisions are cryptographically appended to the immutable SHA-256 audit ledger with timestamp and reviewer identity.
            </p>
          </div>

          {/* Action Footer */}
          <div className="pt-2 border-t border-obsidian-800 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 rounded-lg text-xs font-medium text-slate-400 hover:text-slate-200 hover:bg-obsidian-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !notes.trim()}
              className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-medium text-white transition-colors shadow-sm"
            >
              {isSubmitting ? 'Recording to Ledger...' : 'Commit Disposition'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

