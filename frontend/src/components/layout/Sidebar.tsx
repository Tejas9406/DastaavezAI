import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  FileText,
  FileCheck2,
  ShieldAlert,
  Scale,
  History,
  Settings,
  UploadCloud,
  ShieldCheck,
  ChevronRight,
  Sparkles
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface SidebarProps {
  isOpen: boolean;
  onClose?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { applications, backendStatus } = useApp();

  const pendingCount = applications.filter(a => a.status === 'PENDING').length;
  const attentionCount = applications.filter(a => a.status === 'ATTENTION_REQUIRED').length;

  const navItems = [
    {
      to: '/',
      label: 'Overview',
      icon: LayoutDashboard,
      badge: null
    },
    {
      to: '/applications',
      label: 'Applications',
      icon: FileText,
      badge: attentionCount > 0 ? `${attentionCount} action` : `${pendingCount} new`,
      badgeVariant: attentionCount > 0 ? 'amber' : 'blue'
    },
    {
      to: '/review',
      label: 'Document Review',
      icon: FileCheck2,
      badge: 'Reviewer'
    },
    {
      to: '/evaluations',
      label: 'Evaluation Results',
      icon: ShieldAlert,
      badge: null
    },
    {
      to: '/rules',
      label: 'Regulatory Rules',
      icon: Scale,
      badge: null
    },
    {
      to: '/audit',
      label: 'Audit Trail',
      icon: History,
      badge: null
    },
    {
      to: '/settings',
      label: 'Settings',
      icon: Settings,
      badge: null
    }
  ];

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* Sidebar container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-40 w-64 bg-slate-900 border-r border-slate-800 text-slate-300 flex flex-col transition-transform duration-200 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="h-16 px-5 border-b border-slate-800/80 flex items-center justify-between">
          <NavLink to="/" onClick={onClose} className="flex items-center gap-3 group">
            <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/20 group-hover:bg-blue-500 transition-colors">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-white text-base tracking-tight">Dastaavez</span>
                <span className="text-xs font-semibold px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-400 border border-blue-500/30">
                  AI
                </span>
              </div>
              <p className="text-[10px] text-slate-400 font-medium tracking-wide uppercase">
                Regulatory Compliance System
              </p>
            </div>
          </NavLink>
        </div>

        {/* Quick Action: Document Upload */}
        <div className="p-3">
          <NavLink
            to="/upload"
            onClick={onClose}
            className={({ isActive }) =>
              `flex items-center justify-between px-3.5 py-2.5 rounded-lg text-xs font-semibold transition-all ${
                isActive
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-blue-950/60 hover:bg-blue-900/80 text-blue-300 border border-blue-800/40'
              }`
            }
          >
            <div className="flex items-center gap-2.5">
              <UploadCloud className="w-4 h-4" />
              <span>Upload Document Package</span>
            </div>
            <Sparkles className="w-3.5 h-3.5 text-blue-400 opacity-80" />
          </NavLink>
        </div>

        {/* Navigation list */}
        <nav className="flex-1 px-3 py-2 space-y-1 overflow-y-auto">
          <div className="px-3 pb-1.5 pt-2 text-[11px] font-semibold tracking-wider uppercase text-slate-500">
            Navigation Menu
          </div>

          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onClose}
              end={item.to === '/'}
              className={({ isActive }) =>
                `group flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/70'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <div className="flex items-center gap-3">
                    <item.icon
                      className={`w-4 h-4 transition-colors ${
                        isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-200'
                      }`}
                    />
                    <span>{item.label}</span>
                  </div>

                  {item.badge && (
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                        isActive
                          ? 'bg-white/20 text-white'
                          : item.badgeVariant === 'amber'
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Sidebar Footer with Status and Version */}
        <div className="p-3 border-t border-slate-800/80 bg-slate-900/90 space-y-2">
          <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 text-xs">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[11px] text-slate-400 font-medium">FastAPI Engine</span>
              <span className={`inline-flex items-center gap-1 text-[10px] font-semibold ${
                backendStatus.connected ? 'text-emerald-400' : 'text-amber-400'
              }`}>
                <span className={`w-1.5 h-1.5 rounded-full ${backendStatus.connected ? 'bg-emerald-400' : 'bg-amber-400'}`} />
                {backendStatus.connected ? 'Active' : 'Offline'}
              </span>
            </div>
            <p className="text-[10px] text-slate-500 truncate">
              {backendStatus.connected ? 'Connected to local FastAPI' : 'Using verified demo dataset'}
            </p>
          </div>

          <div className="flex items-center justify-between px-1 text-[11px] text-slate-500 font-medium">
            <span>Dastaavez AI v1.2.0</span>
            <span className="text-[10px] uppercase tracking-wider text-slate-400">SIH Edition</span>
          </div>
        </div>
      </aside>
    </>
  );
};
