import React, { useState } from 'react';
import {
  Server,
  User,
  Bell,
  RotateCcw,
  CheckCircle2,
  RefreshCw,
  ExternalLink,
  Save,
  AlertTriangle
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const SettingsPage: React.FC = () => {
  const {
    userProfile,
    settings,
    updateSettings,
    backendStatus,
    checkBackendHealth,
    resetToDefaults
  } = useApp();

  const [backendUrl, setBackendUrl] = useState(settings.backendUrl);
  const [compactDensity, setCompactDensity] = useState(settings.compactDensity);
  const [emailNotifications, setEmailNotifications] = useState(settings.emailNotifications);
  const [highPriorityAlerts, setHighPriorityAlerts] = useState(settings.highPriorityAlerts);
  const [auditLoggingEnabled, setAuditLoggingEnabled] = useState(settings.auditLoggingEnabled);
  const [confidenceThreshold, setConfidenceThreshold] = useState(settings.confidenceThreshold);

  const [savedMessage, setSavedMessage] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      backendUrl,
      compactDensity,
      emailNotifications,
      highPriorityAlerts,
      auditLoggingEnabled,
      confidenceThreshold
    });

    setSavedMessage(true);
    setTimeout(() => setSavedMessage(false), 2500);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-slate-900 tracking-tight">
          System &amp; Reviewer Configuration
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Configure reviewer preferences, FastAPI backend integration endpoints, and local demonstration state.
        </p>
      </div>

      <form onSubmit={handleSaveSettings} className="space-y-6">
        {/* Backend API Connection Card */}
        <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-blue-50 text-blue-600">
                <Server className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-sm">
                  FastAPI Backend Connection
                </h3>
                <p className="text-xs text-slate-500">
                  Target URL for teammate&apos;s Python/FastAPI verification microservice
                </p>
              </div>
            </div>

            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border ${
                backendStatus.connected
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-amber-50 text-amber-800 border-amber-200'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  backendStatus.connected ? 'bg-emerald-500' : 'bg-amber-500'
                }`}
              />
              <span>{backendStatus.connected ? 'Connected (Live)' : 'Demonstration Mode (Offline)'}</span>
            </span>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Backend API Base URL
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={backendUrl}
                  onChange={(e) => setBackendUrl(e.target.value)}
                  placeholder="http://localhost:8000"
                  className="flex-1 font-mono text-xs rounded-lg border border-slate-300 px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                />
                <button
                  type="button"
                  onClick={() => checkBackendHealth()}
                  disabled={backendStatus.checking}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg border border-slate-200 flex items-center gap-1.5 transition-colors"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${backendStatus.checking ? 'animate-spin' : ''}`} />
                  <span>{backendStatus.checking ? 'Checking...' : 'Ping Endpoint'}</span>
                </button>
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                Default: <code className="bg-slate-100 px-1 py-0.5 rounded font-mono">http://localhost:8000</code>. Expected health endpoint: <code className="bg-slate-100 px-1 py-0.5 rounded font-mono">/health</code>
              </p>
            </div>

            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-slate-600 space-y-1">
              <p className="font-semibold text-slate-800">Connection Status Diagnosis:</p>
              <p className="text-[11px] font-mono">{backendStatus.message}</p>
            </div>

            <div className="pt-2 flex items-center justify-between text-[11px]">
              <span className="text-slate-500">
                FastAPI Swagger / OpenAPI Interface:
              </span>
              <a
                href={`${backendUrl}/docs`}
                target="_blank"
                rel="noreferrer"
                className="text-blue-600 hover:underline flex items-center gap-1 font-semibold"
              >
                <span>Open {backendUrl}/docs</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>

        {/* Reviewer Profile Information */}
        <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-xs space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
            <div className="p-2 rounded-lg bg-blue-50 text-blue-600">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Reviewer Credentials</h3>
              <p className="text-xs text-slate-500">Authenticated inspector profile</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <span className="text-slate-400 font-medium">Reviewer Name</span>
              <p className="font-bold text-slate-900 text-sm mt-0.5">{userProfile.name}</p>
            </div>

            <div>
              <span className="text-slate-400 font-medium">Official Title</span>
              <p className="font-semibold text-slate-800 mt-0.5">{userProfile.role}</p>
            </div>

            <div>
              <span className="text-slate-400 font-medium">Department</span>
              <p className="font-medium text-slate-800 mt-0.5">{userProfile.department}</p>
            </div>

            <div>
              <span className="text-slate-400 font-medium">Officer Badge ID</span>
              <p className="font-mono font-bold text-blue-600 mt-0.5">{userProfile.badgeNumber}</p>
            </div>
          </div>
        </div>

        {/* System & Notification Preferences */}
        <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-xs space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
            <div className="p-2 rounded-lg bg-blue-50 text-blue-600">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Reviewer Preferences</h3>
              <p className="text-xs text-slate-500">Display density and notification rules</p>
            </div>
          </div>

          <div className="space-y-3 text-xs">
            <label className="flex items-center justify-between p-3 rounded-lg border border-slate-100 hover:bg-slate-50 cursor-pointer">
              <div>
                <p className="font-bold text-slate-800">High-Priority Discrepancy Alerts</p>
                <p className="text-slate-500 text-[11px]">
                  Show immediate notifications when confidence falls below threshold or dates are smudged.
                </p>
              </div>
              <input
                type="checkbox"
                checked={highPriorityAlerts}
                onChange={(e) => setHighPriorityAlerts(e.target.checked)}
                className="w-4 h-4 text-blue-600 rounded"
              />
            </label>

            <label className="flex items-center justify-between p-3 rounded-lg border border-slate-100 hover:bg-slate-50 cursor-pointer">
              <div>
                <p className="font-bold text-slate-800">Continuous Audit Logging</p>
                <p className="text-slate-500 text-[11px]">
                  Automatically append all reviewer sign-offs and approvals to provenance ledger.
                </p>
              </div>
              <input
                type="checkbox"
                checked={auditLoggingEnabled}
                onChange={(e) => setAuditLoggingEnabled(e.target.checked)}
                className="w-4 h-4 text-blue-600 rounded"
              />
            </label>

            <div className="p-3 rounded-lg border border-slate-100 space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-bold text-slate-800">OCR Confidence Auto-Verification Threshold</p>
                  <p className="text-slate-500 text-[11px]">
                    Fields extracted with confidence lower than this threshold will be flagged for review.
                  </p>
                </div>
                <span className="font-mono font-bold text-blue-600">{confidenceThreshold}%</span>
              </div>
              <input
                type="range"
                min="50"
                max="99"
                value={confidenceThreshold}
                onChange={(e) => setConfidenceThreshold(Number(e.target.value))}
                className="w-full accent-blue-600"
              />
            </div>
          </div>
        </div>

        {/* Action Bar */}
        <div className="flex items-center justify-between pt-2">
          <button
            type="button"
            onClick={() => setShowResetConfirm(true)}
            className="px-4 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 border border-rose-200 rounded-lg transition-colors flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Demo Data to Initial</span>
          </button>

          <div className="flex items-center gap-3">
            {savedMessage && (
              <span className="text-xs font-bold text-emerald-600 flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" />
                <span>Preferences Saved!</span>
              </span>
            )}
            <button
              type="submit"
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold shadow-xs transition-colors flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Configuration</span>
            </button>
          </div>
        </div>
      </form>

      {/* Reset Confirmation Dialog */}
      {showResetConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-200 max-w-md w-full p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-rose-50 text-rose-600">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-base">Reset Demonstration Data?</h3>
                <p className="text-xs text-slate-500">Restore factory demonstration state</p>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              This will clear your local browser storage and re-populate the sample applications, documents, compliance findings, and audit events.
            </p>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowResetConfirm(false)}
                className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => resetToDefaults()}
                className="px-4 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-2xs"
              >
                Confirm Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
