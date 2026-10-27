import React from 'react';
import { Info, RefreshCw, Server, ArrowUpRight } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Link } from 'react-router-dom';

export const DemoBanner: React.FC = () => {
  const { backendStatus, checkBackendHealth, settings } = useApp();

  return (
    <aside aria-label="Demonstration environment status" className="bg-slate-900 border-b border-slate-800 text-slate-300 text-xs py-2 px-4">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="flex h-2 w-2 relative">
            <span
              className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                backendStatus.connected ? 'bg-emerald-400' : 'bg-amber-400'
              }`}
            />
            <span
              className={`relative inline-flex rounded-full h-2 w-2 ${
                backendStatus.connected ? 'bg-emerald-500' : 'bg-amber-500'
              }`}
            />
          </span>
          <span className="font-semibold text-white">
            {backendStatus.connected ? 'FastAPI Backend Connected' : 'Demonstration Mode'}
          </span>
          <span className="hidden sm:inline text-slate-400">|</span>
          <span className="hidden md:inline text-slate-400">
            {backendStatus.connected
              ? `Live API active at ${settings.backendUrl}`
              : 'Interactive prototype with typed demonstration data. Ready for FastAPI connection.'}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => checkBackendHealth()}
            disabled={backendStatus.checking}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors border border-slate-700 text-xs"
            title="Ping FastAPI health check"
          >
            <RefreshCw className={`w-3 h-3 ${backendStatus.checking ? 'animate-spin' : ''}`} />
            <span>{backendStatus.checking ? 'Checking...' : 'Check Health'}</span>
          </button>

          <Link
            to="/settings"
            className="inline-flex items-center gap-1 text-blue-400 hover:text-blue-300 transition-colors"
          >
            <span>Backend Settings</span>
            <ArrowUpRight className="w-3 h-3" />
          </Link>
        </div>
      </div>
    </aside>
  );
};
