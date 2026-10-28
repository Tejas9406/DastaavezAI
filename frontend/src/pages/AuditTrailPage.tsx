import React, { useState, useEffect } from 'react';
import { History, ShieldCheck, AlertTriangle, RefreshCw, Hash, Lock, CheckCircle2 } from 'lucide-react';
import { AuditEventItem, AuditVerificationResponse } from '../types';
import { ApiService } from '../services/api';

export const AuditTrailPage: React.FC = () => {
  const [events, setEvents] = useState<AuditEventItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [verification, setVerification] = useState<AuditVerificationResponse | null>(null);
  const [verifying, setVerifying] = useState<boolean>(false);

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

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white">Cryptographic Audit Trail & Chain Verification</h1>
          <p className="text-xs text-slate-400">
            Canonicalized RFC 8785 JSON with SHA-256 cryptographic block chaining
          </p>
        </div>

        <button
          onClick={runVerification}
          disabled={verifying}
          className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium flex items-center gap-2 self-start transition-colors shadow-sm disabled:opacity-40"
        >
          <RefreshCw className={`w-4 h-4 ${verifying ? 'animate-spin' : ''}`} />
          <span>{verifying ? 'Verifying Chain...' : 'Verify Cryptographic Hash Chain'}</span>
        </button>
      </div>

      {/* Verification Status Card */}
      {verification && (
        <div className={`p-4 rounded-xl border flex items-center justify-between gap-4 ${
          verification.status === 'VALID'
            ? 'bg-emerald-950/20 border-emerald-500/40 text-emerald-300'
            : 'bg-rose-950/20 border-rose-500/40 text-rose-300'
        }`}>
          <div className="flex items-center gap-3">
            {verification.status === 'VALID' ? (
              <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0" />
            ) : (
              <AlertTriangle className="w-6 h-6 text-rose-400 shrink-0" />
            )}
            <div>
              <div className="flex items-center gap-2 font-mono text-xs">
                <span className="font-bold tracking-wide">
                  {verification.status === 'VALID' ? 'CRYPTOGRAPHIC CHAIN VERIFIED' : 'CHAIN COMPROMISE DETECTED'}
                </span>
                <span>•</span>
                <span>{verification.total_blocks} Blocks Re-Calculated</span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">{verification.message}</p>
            </div>
          </div>

          {verification.head_hash && (
            <div className="hidden lg:block text-right font-mono text-[11px] text-slate-400">
              <span className="block text-[10px] text-slate-500 uppercase">Head Block Hash</span>
              <span className="text-emerald-400">{verification.head_hash.slice(0, 24)}...</span>
            </div>
          )}
        </div>
      )}

      {/* Honest Adversarial Boundary Disclosure */}
      <div className="bg-obsidian-900 border border-obsidian-700/80 rounded-xl p-4 text-xs text-slate-300 space-y-1">
        <div className="flex items-center gap-2 text-slate-400 font-semibold">
          <Lock className="w-3.5 h-3.5 text-slate-400" />
          <span>Tamper-Evidence vs Immutability Boundary</span>
        </div>
        <p className="text-slate-400 text-[11px] leading-relaxed">
          The local SHA-256 hash chain provides mathematically verifiable <strong>tamper-evidence</strong> against localized modification, middle-record deletion, or reordering within the SQLite database. However, without an external trusted timestamping authority (TSA) or decentralized ledger checkpoint, a local chain cannot defend against an adversary who overwrites the entire database file from scratch.
        </p>
      </div>

      {/* Event Timeline */}
      <div className="bg-obsidian-900 border border-obsidian-700/80 rounded-xl overflow-hidden shadow-sm">
        <div className="px-5 py-3 border-b border-obsidian-700 flex justify-between items-center text-xs text-slate-400">
          <span>Sequential Event Log</span>
          <span className="font-mono">{events.length} Blocks Recorded</span>
        </div>

        {loading ? (
          <div className="p-12 text-center text-slate-500 text-xs font-mono">
            Loading cryptographic blocks...
          </div>
        ) : events.length === 0 ? (
          <div className="p-12 text-center text-slate-500 text-xs">
            No audit events found.
          </div>
        ) : (
          <div className="divide-y divide-obsidian-800">
            {events.map((e) => (
              <div key={e.id} className="p-4 hover:bg-obsidian-850 transition-colors space-y-2">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="px-1.5 py-0.5 rounded bg-obsidian-800 border border-obsidian-700 font-mono text-[11px] text-emerald-400 font-bold">
                        Block #{e.sequence_index}
                      </span>
                      <span className="text-xs font-semibold text-white">{e.action}</span>
                      <span className="text-slate-500">•</span>
                      <span className="text-xs text-slate-400">{e.actor_name}</span>
                    </div>

                    <p className="text-[11px] font-mono text-slate-300 break-all bg-obsidian-950 p-2 rounded border border-obsidian-800">
                      {e.payload}
                    </p>
                  </div>

                  <div className="text-right font-mono text-[11px] text-slate-500 shrink-0">
                    <span>{e.timestamp?.replace('T', ' ').slice(0, 19)} UTC</span>
                  </div>
                </div>

                {/* Hashes Row */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-[10px] font-mono text-slate-500 pt-1">
                  <div className="truncate">
                    <span className="text-slate-600">Prev Hash: </span>
                    <span className="text-slate-400">{e.previous_entry_hash}</span>
                  </div>
                  <div className="truncate text-right">
                    <span className="text-slate-600">Entry Hash: </span>
                    <span className="text-emerald-400/90">{e.entry_hash}</span>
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

