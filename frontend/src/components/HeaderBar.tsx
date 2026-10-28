import React from 'react';
import { AlertTriangle, ShieldCheck, CheckCircle2, Cpu } from 'lucide-react';
import { DemoRole } from '../types';

interface HeaderBarProps {
  currentTab: string;
  activeRole: DemoRole;
}

export const HeaderBar: React.FC<HeaderBarProps> = ({ currentTab, activeRole }) => {
  const getTabTitle = () => {
    switch (currentTab) {
      case 'overview':
        return {
          title: 'Scrutiny Overview & Executive Dashboard',
          subtitle: 'Institutional application queue status, key metrics, and direct demo entry points',
        };
      case 'queue':
        return {
          title: 'Institutional Application Scrutiny Queue',
          subtitle: 'Multi-dossier intake registry and regulatory defect monitoring',
        };
      case 'workspace':
        return {
          title: 'Case Scrutiny Workstation & Evidence Trace',
          subtitle: 'Dual-pane evidence canvas, synchronized citations, and deterministic AST verification',
        };
      case 'rules':
        return {
          title: 'Regulatory Rule Catalogue & Statutory Verification',
          subtitle: 'Deterministic AST policy engine with verified AICTE / Gazette authority traceability',
        };
      case 'audit':
        return {
          title: 'Cryptographic Audit Trail & Chain Verification',
          subtitle: 'RFC 8785 canonical JSON event ledger with SHA-256 block hash integrity verification',
        };
      case 'report':
        return {
          title: 'Official Statutory Compliance Scrutiny Dossier',
          subtitle: 'Executive adjudication summary, document fingerprints, and audit sign-off',
        };
      default:
        return {
          title: 'Dastaavez AI Workbench',
          subtitle: 'Regulatory Document Scrutiny Workbench',
        };
    }
  };

  const { title, subtitle } = getTabTitle();

  return (
    <div className="bg-white border-b border-gov-border shrink-0 select-none print:hidden">
      {/* Top Disclaimer Banner */}
      <div className="bg-amber-50/90 border-b border-amber-200/80 px-4 py-1.5 text-xs text-amber-900 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-700 shrink-0" />
          <span className="text-[11px] leading-tight font-medium">
            <strong className="font-semibold text-amber-950">PROTOTYPE DEMONSTRATION MODE:</strong> Role switching is simulated for evaluation. Genuine deployments require server-verified digital signature authentication.
          </span>
        </div>
        <div className="flex items-center gap-2 text-[10px] font-mono text-amber-800">
          <span className="px-1.5 py-0.2 rounded bg-amber-100 font-semibold border border-amber-300">
            SIH 2026 · Challenge SIH26261
          </span>
          <span>•</span>
          <span>Local SQLite Hash-Chain</span>
        </div>
      </div>

      {/* Main Header Bar */}
      <div className="px-6 py-3 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-lg font-bold text-gov-text tracking-tight">{title}</h1>
          <p className="text-xs text-gov-text-secondary mt-0.5">{subtitle}</p>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 px-2.5 py-1 rounded-md bg-gov-muted border border-gov-border text-[11px] font-mono text-gov-text-secondary">
            <Cpu className="w-3.5 h-3.5 text-navy-600" />
            <span>Pure-Python Engine</span>
          </div>

          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-teal-50 border border-teal-200 text-teal-800 text-[11px] font-medium">
            <span className="w-2 h-2 rounded-full bg-teal-600 inline-block animate-pulse"></span>
            <span>Local Mode Active</span>
          </div>
        </div>
      </div>
    </div>
  );
};
