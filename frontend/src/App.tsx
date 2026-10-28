import React, { useState, useEffect } from 'react';
import { DemoRole } from './types';
import { Sidebar } from './components/Sidebar';
import { HeaderBar } from './components/HeaderBar';
import { OverviewPage } from './pages/OverviewPage';
import { CaseQueuePage } from './pages/CaseQueuePage';
import { CaseWorkspacePage } from './pages/CaseWorkspacePage';
import { RulesCatalogPage } from './pages/RulesCatalogPage';
import { AuditTrailPage } from './pages/AuditTrailPage';
import { ComplianceReportPage } from './pages/ComplianceReportPage';
import { ApiService } from './services/api';

export function App() {
  const [currentTab, setCurrentTab] = useState<string>('overview');
  const [activeCaseId, setActiveCaseId] = useState<string | null>(null);
  const [activeCaseNumber, setActiveCaseNumber] = useState<string | null>(null);
  const [activeInstitutionName, setActiveInstitutionName] = useState<string | null>(null);
  const [activeRole, setActiveRole] = useState<DemoRole>('reviewer');

  const handleOpenCase = async (caseId: string) => {
    setActiveCaseId(caseId);
    setCurrentTab('workspace');
    try {
      const data = await ApiService.getCaseDetail(caseId);
      setActiveCaseNumber(data.case_number);
      setActiveInstitutionName(data.institution_name);
    } catch (e) {
      console.error('Failed to load active case context', e);
    }
  };

  const handleOpenReport = (caseId: string) => {
    setActiveCaseId(caseId);
    setCurrentTab('report');
  };

  return (
    <div className="h-screen w-screen flex bg-gov-bg text-gov-text font-sans antialiased overflow-hidden selection:bg-navy-100 selection:text-navy-950">
      {/* Persistent Left Sidebar Navigation */}
      <Sidebar
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        activeRole={activeRole}
        setActiveRole={setActiveRole}
        activeCaseId={activeCaseId}
        activeCaseNumber={activeCaseNumber}
        activeInstitutionName={activeInstitutionName}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        <HeaderBar currentTab={currentTab} activeRole={activeRole} />

        <main className="flex-1 overflow-y-auto min-w-0">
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
    </div>
  );
}

export default App;
