import React, { useState } from 'react';
import { DemoRole } from './types';
import { Navbar } from './components/Navbar';
import { OverviewPage } from './pages/OverviewPage';
import { CaseQueuePage } from './pages/CaseQueuePage';
import { CaseWorkspacePage } from './pages/CaseWorkspacePage';
import { RulesCatalogPage } from './pages/RulesCatalogPage';
import { AuditTrailPage } from './pages/AuditTrailPage';
import { ComplianceReportPage } from './pages/ComplianceReportPage';

export function App() {
  const [currentTab, setCurrentTab] = useState<string>('overview');
  const [activeCaseId, setActiveCaseId] = useState<string | null>(null);
  const [activeRole, setActiveRole] = useState<DemoRole>('reviewer');

  const handleOpenCase = (caseId: string) => {
    setActiveCaseId(caseId);
    setCurrentTab('workspace');
  };

  const handleOpenReport = (caseId: string) => {
    setActiveCaseId(caseId);
    setCurrentTab('report');
  };

  return (
    <div className="min-h-screen bg-obsidian-950 text-slate-100 flex flex-col font-sans selection:bg-emerald-500/20">
      <Navbar
        currentTab={currentTab}
        setCurrentTab={(tab) => {
          setCurrentTab(tab);
        }}
        activeRole={activeRole}
        setActiveRole={setActiveRole}
      />

      <main className="flex-1 overflow-x-hidden">
        {currentTab === 'overview' && (
          <OverviewPage
            onOpenCase={handleOpenCase}
            onNavigateTab={(tab) => setCurrentTab(tab)}
          />
        )}

        {currentTab === 'queue' && (
          <CaseQueuePage onOpenCase={handleOpenCase} />
        )}

        {currentTab === 'workspace' && activeCaseId && (
          <CaseWorkspacePage
            caseId={activeCaseId}
            onBack={() => setCurrentTab('queue')}
            onOpenReport={handleOpenReport}
          />
        )}

        {currentTab === 'rules' && <RulesCatalogPage />}

        {currentTab === 'audit' && <AuditTrailPage />}

        {currentTab === 'report' && activeCaseId && (
          <ComplianceReportPage
            caseId={activeCaseId}
            onBack={() => setCurrentTab('workspace')}
          />
        )}
      </main>
    </div>
  );
}

export default App;

