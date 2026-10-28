import React from 'react';
import { ShieldCheck, FileText, CheckSquare, History, Scale, UserCheck, AlertTriangle } from 'lucide-react';
import { DemoRole } from '../types';
import { ApiService } from '../services/api';

interface NavbarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  activeRole: DemoRole;
  setActiveRole: (role: DemoRole) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  setCurrentTab,
  activeRole,
  setActiveRole,
}) => {
  const handleRoleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newRole = e.target.value as DemoRole;
    setActiveRole(newRole);
    const nameMap: Record<DemoRole, string> = {
      reviewer: 'Dr. Rajesh Varma (Simulated Senior Reviewer)',
      auditor: 'Smt. Ananya Sen (Simulated Appellate Auditor)',
      admin: 'Shri Vikram Mehta (Simulated System Admin)',
      applicant: 'Pragati Technical Campus (Simulated Principal)',
    };
    ApiService.setDemoContext(newRole, nameMap[newRole]);
  };

  return (
    <header className="border-b border-obsidian-700 bg-obsidian-900/90 backdrop-blur sticky top-0 z-40">
      {/* Top Simulated Role Disclaimer Banner */}
      <div className="bg-amber-950/40 border-b border-amber-900/40 px-4 py-1 text-xs text-amber-300/90 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <span>
            <strong>PROTOTYPE DEMONSTRATION MODE:</strong> Client-side role selection is simulated for workflow demonstration. This does not provide cryptographic authentication or security isolation.
          </span>
        </div>
        <div className="flex items-center gap-1 font-mono text-[11px] text-amber-200/80">
          <span>SIH26261</span>
          <span>•</span>
          <span>AICTE Regulatory Workbench</span>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => setCurrentTab('overview')}>
          <div className="w-9 h-9 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shadow-sm shadow-emerald-500/10">
            <Scale className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-base tracking-tight text-white">Dastaavez AI</span>
              <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-obsidian-700 text-slate-300 border border-obsidian-600">v3.1</span>
            </div>
            <p className="text-[11px] text-slate-400 hidden sm:block">Regulatory Document Scrutiny & Scrutiny Workbench</p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex items-center gap-1">
          <button
            onClick={() => setCurrentTab('overview')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors flex items-center gap-1.5 ${
              currentTab === 'overview'
                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-obsidian-800'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Overview</span>
          </button>

          <button
            onClick={() => setCurrentTab('queue')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors flex items-center gap-1.5 ${
              currentTab === 'queue' || currentTab === 'workspace'
                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-obsidian-800'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Case Scrutiny Queue</span>
          </button>

          <button
            onClick={() => setCurrentTab('rules')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors flex items-center gap-1.5 ${
              currentTab === 'rules'
                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-obsidian-800'
            }`}
          >
            <CheckSquare className="w-3.5 h-3.5" />
            <span>Regulatory Rules</span>
          </button>

          <button
            onClick={() => setCurrentTab('audit')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors flex items-center gap-1.5 ${
              currentTab === 'audit'
                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-obsidian-800'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            <span>Audit Trail</span>
          </button>
        </nav>

        {/* Role Selector */}
        <div className="flex items-center gap-2 border-l border-obsidian-700 pl-4">
          <UserCheck className="w-4 h-4 text-slate-400 shrink-0" />
          <div className="flex flex-col">
            <label className="text-[10px] uppercase font-mono text-slate-400">Active Demo Context</label>
            <select
              value={activeRole}
              onChange={handleRoleChange}
              className="bg-obsidian-800 border border-obsidian-700 rounded px-2 py-0.5 text-xs text-slate-200 focus:outline-none focus:border-emerald-500 font-mono"
            >
              <option value="reviewer">Reviewer (Senior Scrutiny Officer)</option>
              <option value="auditor">Auditor (Read-Only Vigilance)</option>
              <option value="admin">Admin (Rule Authority)</option>
              <option value="applicant">Applicant (Institution Principal)</option>
            </select>
          </div>
        </div>
      </div>
    </header>
  );
};

