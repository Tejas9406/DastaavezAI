import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { TopNav } from './TopNav';
import { DemoBanner } from '../common/DemoBanner';

export const AppLayout: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* Top Demonstration Environment Banner */}
      <DemoBanner />

      <div className="flex-1 flex">
        {/* Persistent Responsive Sidebar */}
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        {/* Main Content Area */}
        <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
          <TopNav onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} />

          <main className="flex-1 p-4 lg:p-6 overflow-y-auto">
            <div className="max-w-7xl mx-auto space-y-6">
              <Outlet />
            </div>
          </main>

          {/* Reviewer Workspace Footer */}
          <footer className="border-t border-slate-200/80 bg-white py-3 px-6 text-center text-xs text-slate-500">
            <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
              <span>
                &copy; 2026 <strong>Dastaavez AI</strong> — Automated Document Validation & Regulatory Compliance Verification System.
              </span>
              <span className="text-[11px] text-slate-400">
                Developed for Smart India Hackathon (SIH) &bull; Member 1: Frontend &amp; API Integration
              </span>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
};
