import React from 'react';
import {
  LayoutDashboard,
  FileSpreadsheet,
  FileText,
  Scale,
  ShieldCheck,
  History,
  FileCheck2,
  ChevronRight,
  UserCheck,
  Building2,
  ExternalLink,
} from 'lucide-react';
import { DemoRole } from '../types';
import { ApiService } from '../services/api';

interface SidebarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  activeRole: DemoRole;
  setActiveRole: (role: DemoRole) => void;
  activeCaseId: string | null;
  activeCaseNumber?: string | null;
  activeInstitutionName?: string | null;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  setCurrentTab,
  activeRole,
  setActiveRole,
  activeCaseId,
  activeCaseNumber,
  activeInstitutionName,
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

  const navItems = [
    {
      id: 'overview',
      label: 'Overview Dashboard',
      description: 'Scrutiny summary & demo launches',
      icon: LayoutDashboard,
    },
    {
      id: 'queue',
      label: 'Applications Queue',
      description: 'Institutional approval dossiers',
      icon: FileSpreadsheet,
    },
    {
      id: 'rules',
      label: 'Regulatory Rules',
      description: 'Statutory AST rule engine',
      icon: Scale,
    },
    {
      id: 'audit',
      label: 'Audit Trail',
      description: 'Cryptographic SHA-256 ledger',
      icon: History,
    },
  ];

  return (
    <aside className="w-64 bg-white border-r border-gov-border flex flex-col shrink-0 select-none z-30 print:hidden">
      {/* Brand Header */}
      <div className="p-4 border-b border-gov-border bg-gov-card">
        <div
          className="flex items-start gap-3 cursor-pointer group"
          onClick={() => setCurrentTab('overview')}
        >
          <div className="w-10 h-10 rounded-lg bg-navy-700 flex items-center justify-center text-white shadow-gov-sm group-hover:bg-navy-800 transition-colors shrink-0">
            <Scale className="w-5 h-5 text-teal-100" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-base tracking-tight text-gov-text">
                Dastaavez AI
              </span>
              <span className="text-[10px] uppercase font-mono px-1.5 py-0.2 rounded bg-navy-50 text-navy-700 border border-navy-200 font-semibold">
                v3.1
              </span>
            </div>
            <p className="text-[11px] text-gov-text-secondary leading-tight mt-0.5 truncate">
              Regulatory Document Scrutiny
            </p>
            <div className="flex items-center gap-1.5 mt-1">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-teal-600 animate-pulse"></span>
              <span className="text-[10px] font-mono text-gov-text-muted">
                SIH 2026 · SIH26261
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Navigation List */}
      <div className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
        <div className="px-2 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-gov-text-muted">
          Scrutiny Modules
        </div>

        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            currentTab === item.id ||
            (item.id === 'queue' && (currentTab === 'workspace' || currentTab === 'report'));

          return (
            <button
              key={item.id}
              onClick={() => setCurrentTab(item.id)}
              className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-medium transition-all flex items-center justify-between group ${
                isActive
                  ? 'bg-navy-50 text-navy-700 font-semibold border border-navy-200/80 shadow-gov-sm'
                  : 'text-gov-text-secondary hover:text-gov-text hover:bg-gov-muted'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Icon
                  className={`w-4 h-4 shrink-0 transition-colors ${
                    isActive ? 'text-navy-700' : 'text-gov-text-muted group-hover:text-gov-text'
                  }`}
                />
                <div className="truncate">
                  <div className="truncate leading-tight">{item.label}</div>
                  <div className="text-[10px] text-gov-text-muted font-normal truncate mt-0.5">
                    {item.description}
                  </div>
                </div>
              </div>
              <ChevronRight
                className={`w-3.5 h-3.5 shrink-0 transition-transform ${
                  isActive ? 'text-navy-600 translate-x-0.5' : 'text-transparent group-hover:text-gov-text-muted'
                }`}
              />
            </button>
          );
        })}

        {/* Active Case Scrutiny Section */}
        {activeCaseId && (
          <div className="pt-4 mt-3 border-t border-gov-border">
            <div className="px-2 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-gov-text-muted flex items-center justify-between">
              <span>Active Dossier</span>
              <span className="text-[9px] font-mono text-teal-700 font-semibold bg-teal-50 px-1 py-0.2 rounded border border-teal-200">
                IN SCRUTINY
              </span>
            </div>

            <div className="bg-gov-card-subtle border border-gov-border rounded-lg p-2.5 mb-2 shadow-gov-sm">
              <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold text-navy-700 truncate">
                <Building2 className="w-3.5 h-3.5 text-navy-600 shrink-0" />
                <span className="truncate">{activeCaseNumber || 'Case Dossier'}</span>
              </div>
              {activeInstitutionName && (
                <div className="text-[11px] text-gov-text-secondary truncate mt-0.5">
                  {activeInstitutionName}
                </div>
              )}
            </div>

            <div className="space-y-1">
              <button
                onClick={() => setCurrentTab('workspace')}
                className={`w-full text-left px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors flex items-center gap-2 ${
                  currentTab === 'workspace'
                    ? 'bg-teal-50 text-teal-700 font-semibold border border-teal-200'
                    : 'text-gov-text-secondary hover:text-gov-text hover:bg-gov-muted'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Scrutiny Workspace</span>
              </button>

              <button
                onClick={() => setCurrentTab('report')}
                className={`w-full text-left px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors flex items-center gap-2 ${
                  currentTab === 'report'
                    ? 'bg-teal-50 text-teal-700 font-semibold border border-teal-200'
                    : 'text-gov-text-secondary hover:text-gov-text hover:bg-gov-muted'
                }`}
              >
                <FileCheck2 className="w-3.5 h-3.5" />
                <span>Official Report</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Footer / Demo Role Context */}
      <div className="p-3 border-t border-gov-border bg-gov-card-subtle">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-bold tracking-wider text-gov-text-muted flex items-center gap-1">
              <UserCheck className="w-3 h-3 text-navy-600" />
              <span>Simulated Demo Role</span>
            </span>
            <span className="text-[9px] font-mono text-amber-700 bg-amber-50 px-1 py-0.2 rounded border border-amber-200">
              MOCK RBAC
            </span>
          </div>

          <select
            value={activeRole}
            onChange={handleRoleChange}
            className="w-full bg-white border border-gov-border rounded-md px-2.5 py-1.5 text-xs text-gov-text font-medium focus:outline-none focus:ring-1 focus:ring-navy-500 focus:border-navy-500 shadow-gov-sm"
          >
            <option value="reviewer">Reviewer (Senior Scrutiny Officer)</option>
            <option value="auditor">Auditor (Appellate / Vigilance)</option>
            <option value="admin">Admin (Statutory Rule Authority)</option>
            <option value="applicant">Applicant (Institution Principal)</option>
          </select>

          <p className="text-[10px] text-gov-text-muted leading-tight">
            Role switching is simulated for demo evaluation. Enforced locally on client & server headers.
          </p>
        </div>
      </div>
    </aside>
  );
};
