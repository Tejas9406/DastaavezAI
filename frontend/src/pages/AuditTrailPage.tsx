import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Download,
  Info
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { AuditEvent, AuditActionType } from '../types';

export const AuditTrailPage: React.FC = () => {
  const { auditEvents, searchQuery, setSearchQuery } = useApp();

  const [selectedType, setSelectedType] = useState<string>('ALL');
  const [selectedEvent, setSelectedEvent] = useState<AuditEvent | null>(null);

  const filteredEvents = useMemo(() => {
    return auditEvents.filter((evt) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        evt.action.toLowerCase().includes(q) ||
        evt.applicationId.toLowerCase().includes(q) ||
        evt.actor.name.toLowerCase().includes(q) ||
        evt.details.toLowerCase().includes(q);

      const matchesType = selectedType === 'ALL' || evt.actionType === selectedType;

      return matchesSearch && matchesType;
    });
  }, [auditEvents, searchQuery, selectedType]);

  const exportAuditLog = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(auditEvents, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `dastaavez_compliance_audit_ledger_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const getActionBadgeColor = (type: AuditActionType) => {
    switch (type) {
      case 'DECISION':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'EVALUATION':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'DOCUMENT':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'APPLICATION':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'SECURITY':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            Compliance Audit Trail &amp; Provenance Ledger
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Cryptographically referable audit log capturing all reviewer decisions, document uploads, and automated checks.
          </p>
        </div>

        <button
          onClick={exportAuditLog}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold shadow-xs transition-colors"
        >
          <Download className="w-4 h-4" />
          <span>Export Audit Log (JSON)</span>
        </button>
      </div>

      {/* Demonstration Boundary Notice */}
      <div className="p-4 rounded-xl bg-slate-900 text-slate-300 border border-slate-800 text-xs flex items-start gap-3">
        <Info className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
        <div>
          <span className="font-bold text-white">Demonstration Provenance Notice:</span> In this frontend prototype, audit events are recorded in local memory and browser storage to demonstrate tamper-evident event streaming. In production, each audit record is signed with the reviewer&apos;s digital certificate and hashed via the backend ledger.
        </div>
      </div>

      {/* Search and Action Filter */}
      <div className="bg-white rounded-xl border border-slate-200/80 p-4 shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 text-xs">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by action, application ID, actor, or keywords..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-500/20"
          />
        </div>

        <div className="flex items-center gap-2">
          <span className="text-slate-400 font-medium">Action Type:</span>
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="text-xs font-medium bg-slate-50 border border-slate-300 rounded-lg px-3 py-1.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          >
            <option value="ALL">All Event Types</option>
            <option value="DECISION">Reviewer Decisions</option>
            <option value="EVALUATION">Automated Evaluations</option>
            <option value="DOCUMENT">Document Uploads</option>
            <option value="APPLICATION">Application Lifecycle</option>
            <option value="SYSTEM">System &amp; Rules</option>
          </select>
        </div>
      </div>

      {/* Audit Log Table */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200/70 text-slate-500 font-semibold uppercase tracking-wider">
                <th className="py-3.5 px-4">Timestamp (IST)</th>
                <th className="py-3.5 px-4">Actor / Reviewer</th>
                <th className="py-3.5 px-4">Action Event</th>
                <th className="py-3.5 px-4">Type</th>
                <th className="py-3.5 px-4">Target Dossier</th>
                <th className="py-3.5 px-4">Details</th>
                <th className="py-3.5 px-4 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredEvents.map((evt) => (
                <tr key={evt.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3.5 px-4 font-mono text-slate-500 whitespace-nowrap">
                    {new Date(evt.timestamp).toLocaleString([], {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                      second: '2-digit'
                    })}
                  </td>
                  <td className="py-3.5 px-4">
                    <p className="font-bold text-slate-900">{evt.actor.name}</p>
                    <p className="text-[11px] text-slate-400">{evt.actor.role}</p>
                  </td>
                  <td className="py-3.5 px-4 font-bold text-slate-800">
                    {evt.action}
                  </td>
                  <td className="py-3.5 px-4">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${getActionBadgeColor(evt.actionType)}`}>
                      {evt.actionType}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 font-mono font-bold text-blue-600 whitespace-nowrap">
                    {evt.applicationId !== 'SYSTEM-GLOBAL' ? (
                      <Link to={`/applications`} className="hover:underline">
                        {evt.applicationId}
                      </Link>
                    ) : (
                      <span className="text-slate-400">System Global</span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-slate-600 max-w-xs truncate">
                    {evt.details}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <button
                      onClick={() => setSelectedEvent(evt)}
                      className="px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-[11px] transition-colors"
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Event Details Modal */}
      {selectedEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-200 max-w-lg w-full p-6 space-y-4">
            <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
              <div>
                <span className="font-mono text-xs font-bold text-slate-400">
                  EVENT ID: {selectedEvent.id}
                </span>
                <h3 className="font-bold text-slate-900 text-base mt-1">
                  {selectedEvent.action}
                </h3>
              </div>
              <span className={`px-2.5 py-1 rounded text-xs font-bold border ${getActionBadgeColor(selectedEvent.actionType)}`}>
                {selectedEvent.actionType}
              </span>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <span className="text-slate-400 font-semibold block">Details</span>
                <p className="text-slate-800 bg-slate-50 p-3 rounded-lg border border-slate-200 leading-relaxed font-mono">
                  {selectedEvent.details}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <div>
                  <span className="text-slate-400 font-semibold block">Actor</span>
                  <p className="font-bold text-slate-900">{selectedEvent.actor.name}</p>
                  <p className="text-slate-500 text-[11px]">{selectedEvent.actor.role}</p>
                </div>
                <div>
                  <span className="text-slate-400 font-semibold block">Target Dossier</span>
                  <p className="font-mono font-bold text-blue-600">{selectedEvent.applicationId}</p>
                </div>
                <div>
                  <span className="text-slate-400 font-semibold block">Logged Timestamp</span>
                  <p className="font-mono text-slate-700">{new Date(selectedEvent.timestamp).toUTCString()}</p>
                </div>
                <div>
                  <span className="text-slate-400 font-semibold block">Source IP / Host</span>
                  <p className="font-mono text-slate-700">{selectedEvent.ipAddress || '10.14.82.119'}</p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setSelectedEvent(null)}
                className="px-4 py-2 bg-slate-900 text-white rounded-lg text-xs font-bold hover:bg-slate-800"
              >
                Close Event Inspector
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
