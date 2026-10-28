import React, { useState } from 'react';
import {
  Gavel,
  AlertCircle,
  X,
  CheckCircle2,
  FileQuestion,
  Ban,
  ShieldCheck,
} from 'lucide-react';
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
      setErrorMsg('Mandatory statutory justification notes must be at least 5 characters long.');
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/40 backdrop-blur-sm">
      <div className="w-full max-w-lg bg-white border border-gov-border rounded-xl shadow-gov-lg overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gov-border flex items-center justify-between bg-gov-card-subtle">
          <div className="flex items-center gap-2.5">
            <Gavel className="w-5 h-5 text-navy-700" />
            <div>
              <h3 className="text-sm font-bold text-gov-text">Record Scrutiny Officer Adjudication</h3>
              <p className="text-[11px] text-gov-text-secondary">
                Formal regulatory determination committed to immutable SHA-256 audit ledger
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gov-text-muted hover:text-gov-text p-1 rounded-md"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {errorMsg && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="bg-gov-card-subtle p-3 rounded-lg border border-gov-border text-xs">
            <span className="text-gov-text-muted uppercase font-bold text-[10px] block">
              Adjudication Target
            </span>
            <span className="font-semibold text-gov-text mt-0.5 block">{targetSummary}</span>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gov-text mb-2">
              Regulatory Determination
            </label>
            <div className="grid grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={() => setDecision('CLARIFICATION_REQUESTED')}
                className={`p-3 rounded-lg border text-xs font-medium flex flex-col items-center gap-1.5 transition-all shadow-gov-sm ${
                  decision === 'CLARIFICATION_REQUESTED'
                    ? 'bg-amber-50 border-amber-400 text-amber-900 font-bold ring-1 ring-amber-400'
                    : 'bg-white border-gov-border text-gov-text-secondary hover:bg-gov-muted'
                }`}
              >
                <FileQuestion className="w-4 h-4 text-amber-600" />
                <span>Request Info</span>
              </button>

              <button
                type="button"
                onClick={() => setDecision('APPROVED')}
                className={`p-3 rounded-lg border text-xs font-medium flex flex-col items-center gap-1.5 transition-all shadow-gov-sm ${
                  decision === 'APPROVED'
                    ? 'bg-emerald-50 border-emerald-400 text-emerald-900 font-bold ring-1 ring-emerald-400'
                    : 'bg-white border-gov-border text-gov-text-secondary hover:bg-gov-muted'
                }`}
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Approve / Pass</span>
              </button>

              <button
                type="button"
                onClick={() => setDecision('REJECTED')}
                className={`p-3 rounded-lg border text-xs font-medium flex flex-col items-center gap-1.5 transition-all shadow-gov-sm ${
                  decision === 'REJECTED'
                    ? 'bg-rose-50 border-rose-400 text-rose-900 font-bold ring-1 ring-rose-400'
                    : 'bg-white border-gov-border text-gov-text-secondary hover:bg-gov-muted'
                }`}
              >
                <Ban className="w-4 h-4 text-rose-600" />
                <span>Issue Defect</span>
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gov-text mb-1.5">
              Mandatory Statutory Scrutiny Rationale <span className="text-rose-600">*</span>
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="State the regulatory grounds, AICTE Approval Process Handbook citations, or document deficiencies supporting this decision..."
              rows={4}
              className="w-full bg-white border border-gov-border rounded-lg p-3 text-xs text-gov-text placeholder-gov-text-muted focus:outline-none focus:ring-1 focus:ring-navy-500 focus:border-navy-500 font-sans resize-none"
            />
            <p className="text-[11px] text-gov-text-muted mt-1 leading-tight">
              Adjudications are cryptographically recorded into the sequential SHA-256 hash chain with officer identity, timestamp, and payload canonicalization.
            </p>
          </div>

          {/* Action Footer */}
          <div className="pt-4 border-t border-gov-border flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-xs font-medium text-gov-text-secondary hover:text-gov-text hover:bg-gov-muted transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !notes.trim()}
              className="px-4 py-2 rounded-lg bg-navy-700 hover:bg-navy-800 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-semibold text-white transition-colors shadow-gov-sm"
            >
              {isSubmitting ? 'Recording to Ledger...' : 'Commit Adjudication to Ledger'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
