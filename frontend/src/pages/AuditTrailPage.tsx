import React, { useState, useEffect } from 'react';
import {
  History,
  ShieldCheck,
  AlertTriangle,
  RefreshCw,
  Hash,
  Lock,
  CheckCircle2,
  Copy,
  Check,
} from 'lucide-react';
import { AuditEventItem, AuditVerificationResponse } from '../types';
import { ApiService } from '../services/api';

export const AuditTrailPage: React.FC = () => {
  const [events, setEvents] = useState<AuditEventItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [verification, setVerification] = useState<AuditVerificationResponse | null>(null);
  const [verifying, setVerifying] = useState<boolean>(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    loadAuditEvents();
    runVerification();
  }, []);

  const loadAuditEvents = async () => {
    setLoading(true);
    try {
      const data = await ApiService.listAuditEvents();
      setEvents(data);
    } catch (err) {
      console.error('Failed to load audit events:', err);
    } finally {
      setLoading(false);
    }
  };

  const runVerification = async () => {
    setVerifying(true);
    try {
      const res = await ApiService.verifyAuditChain();
      setVerification(res);
    } catch (err) {
      console.error('Verification failed:', err);
    } finally {
      setVerifying(false);
    }
  };

  const copyHash = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-gov-text">
            Cryptographic Audit Trail & Chain Verification
          </h1>
          <p className="text-xs text-gov-text-secondary mt-0.5">
            RFC 8785 canonical JSON event serialization with SHA-256 block hash linking for continuous auditability
          </p>
        </div>

        <button
          onClick={runVerification}
          disabled={verifying}
          className="px-4 py-2 rounded-lg bg-navy-700 hover:bg-navy-800 text-white text-xs font-semibold flex items-center gap-2 self-start transition-colors shadow-gov-sm disabled:opacity-40"
        >
          <RefreshCw className={`w-4 h-4 ${verifying ? 'animate-spin' : ''}`} />
          <span>{verifying ? 'Verifying Chain...' : 'Verify Cryptographic Hash Chain'}</span>
        </button>
      </div>

      {/* Verification Status Banner */}
      {verification && (
        <div
          className={`p-5 rounded-xl border flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-gov-sm ${
            verification.status === 'VALID'
              ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
              : 'bg-rose-50 border-rose-300 text-rose-950'
          }`}
        >
          <div className="flex items-start md:items-center gap-3.5">
            {verification.status === 'VALID' ? (
              <CheckCircle2 className="w-6 h-6 text-emerald-700 shrink-0 mt-0.5 md:mt-0" />
            ) : (
              <AlertTriangle className="w-6 h-6 text-rose-700 shrink-0 mt-0.5 md:mt-0" />
            )}
            <div>
              <div className="flex items-center gap-2 font-mono text-xs">
                <span className="font-bold tracking-wide">
                  {verification.status === 'VALID'
                    ? 'CRYPTOGRAPHIC CHAIN VERIFIED'
                    : 'CHAIN COMPROMISE DETECTED'}
                </span>
                <span>•</span>
                <span className="font-semibold">{verification.total_blocks} Blocks Re-Computed</span>
              </div>
              <p className="text-xs text-slate-700 mt-1">{verification.message}</p>
            </div>
          </div>

          {verification.head_hash && (
            <div className="text-left md:text-right font-mono text-[11px] text-slate-700">
              <span className="block text-[10px] text-slate-500 uppercase font-bold">
                Head Block SHA-256
              </span>
              <span className="text-emerald-900 font-bold bg-white/80 px-2 py-0.5 rounded border border-emerald-300">
                {verification.head_hash.slice(0, 24)}...
              </span>
            </div>
          )}
        </div>
      )}

      {/* Honest Adversarial Boundary Disclosure */}
      <div className="bg-white border border-gov-border rounded-xl p-5 text-xs text-gov-text-secondary space-y-1.5 shadow-gov-sm">
        <div className="flex items-center gap-2 text-gov-text font-bold">
          <Lock className="w-4 h-4 text-navy-700" />
          <span>Tamper-Evidence vs Immutability Boundary Disclosure</span>
        </div>
        <p className="leading-relaxed">
          The local SHA-256 hash chain provides mathematically verifiable <strong>tamper-evidence</strong> against localized modification, middle-record deletion, or reordering within the SQLite database. However, without an external trusted timestamping authority (RFC 3161 TSA) or decentralized consensus anchor, a local chain cannot guarantee integrity against an adversary with host-level root access who rewrites the entire database file from scratch.
        </p>
      </div>

      {/* Event Timeline / Ledger Table */}
      <div className="bg-white border border-gov-border rounded-xl overflow-hidden shadow-gov">
        <div className="px-6 py-4 bg-gov-card-subtle border-b border-gov-border flex justify-between items-center text-xs">
          <span className="font-bold text-gov-text">Sequential Audit Blocks</span>
          <span className="font-mono text-gov-text-muted font-medium">
            {events.length} Blocks Recorded
          </span>
        </div>

        {loading ? (
          <div className="p-16 text-center text-gov-text-muted text-xs font-mono">
            Loading cryptographic audit blocks...
          </div>
        ) : events.length === 0 ? (
          <div className="p-16 text-center text-gov-text-muted text-xs">
            No audit events found.
          </div>
        ) : (
          <div className="divide-y divide-gov-border-subtle">
            {events.map((e) => (
              <div
                key={e.id}
                className="p-5 hover:bg-gov-card-subtle transition-colors space-y-2.5"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex items-center gap-2.5">
                      <span className="px-2 py-0.5 rounded bg-navy-50 border border-navy-200 font-mono text-xs text-navy-800 font-bold">
                        Block #{e.sequence_index}
                      </span>
                      <h3 className="text-xs font-bold text-gov-text">{e.action}</h3>
                      <span className="text-gov-border">•</span>
                      <span className="text-xs text-gov-text-secondary">{e.actor_name}</span>
                    </div>

                    <p className="text-[11px] font-mono text-slate-800 break-all bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                      {e.payload}
                    </p>
                  </div>

                  <div className="font-mono text-[11px] text-gov-text-muted shrink-0">
                    <span>{e.timestamp?.replace('T', ' ').slice(0, 19)} UTC</span>
                  </div>
                </div>

                {/* Hashes Row */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[11px] font-mono pt-2 border-t border-gov-border-subtle">
                  <div className="flex items-center justify-between bg-gov-card-subtle p-2 rounded border border-gov-border">
                    <span className="text-gov-text-muted">Prev:</span>
                    <span className="text-slate-700 truncate ml-2 mr-2">
                      {e.previous_entry_hash}
                    </span>
                    <button
                      onClick={() => copyHash(e.previous_entry_hash, `prev-${e.id}`)}
                      className="text-gov-text-muted hover:text-navy-700 p-0.5"
                      title="Copy previous hash"
                    >
                      {copiedId === `prev-${e.id}` ? (
                        <Check className="w-3 h-3 text-teal-600" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                    </button>
                  </div>

                  <div className="flex items-center justify-between bg-gov-card-subtle p-2 rounded border border-gov-border">
                    <span className="text-navy-700 font-semibold">Entry:</span>
                    <span className="text-navy-900 font-bold truncate ml-2 mr-2">
                      {e.entry_hash}
                    </span>
                    <button
                      onClick={() => copyHash(e.entry_hash, `entry-${e.id}`)}
                      className="text-gov-text-muted hover:text-navy-700 p-0.5"
                      title="Copy entry hash"
                    >
                      {copiedId === `entry-${e.id}` ? (
                        <Check className="w-3 h-3 text-teal-600" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
