import React, { useState, useRef, useEffect } from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import {
  Menu,
  Bell,
  Search,
  CheckCircle2,
  AlertTriangle,
  Info,
  ChevronDown,
  User,
  Shield,
  LogOut,
  ExternalLink,
  X
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface TopNavProps {
  onToggleSidebar: () => void;
}

export const TopNav: React.FC<TopNavProps> = ({ onToggleSidebar }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const {
    userProfile,
    notifications,
    unreadNotificationCount,
    markNotificationsAsRead,
    searchQuery,
    setSearchQuery,
    backendStatus
  } = useApp();

  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setShowProfileMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Compute page title from path
  const getPageInfo = () => {
    const path = location.pathname;
    if (path === '/') return { title: 'Compliance Overview', section: 'Dashboard' };
    if (path.startsWith('/applications')) return { title: 'Applications Management', section: 'Compliance Registry' };
    if (path.startsWith('/review')) return { title: 'Document & OCR Verification', section: 'Reviewer Workspace' };
    if (path.startsWith('/evaluations')) return { title: 'Regulatory Compliance Findings', section: 'Rule Verification' };
    if (path.startsWith('/rules')) return { title: 'Regulatory Rules Catalog', section: 'Compliance Framework' };
    if (path.startsWith('/audit')) return { title: 'Audit Trail & Provenance Log', section: 'Governance' };
    if (path.startsWith('/upload')) return { title: 'Document Package Intake', section: 'Ingestion' };
    if (path.startsWith('/settings')) return { title: 'System & Reviewer Settings', section: 'Configuration' };
    return { title: 'Dastaavez AI', section: 'Portal' };
  };

  const pageInfo = getPageInfo();

  return (
    <header className="h-16 bg-white border-b border-slate-200/90 px-4 lg:px-6 flex items-center justify-between sticky top-0 z-30 shadow-2xs">
      {/* Left: Mobile Toggle & Page Title */}
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleSidebar}
          className="p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 lg:hidden transition-colors"
          aria-label="Toggle navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div>
          <div className="flex items-center gap-2 text-xs text-slate-400 font-medium">
            <span>Dastaavez AI</span>
            <span>/</span>
            <span className="text-slate-600 font-semibold">{pageInfo.section}</span>
          </div>
          <h1 className="text-base font-bold text-slate-900 tracking-tight leading-tight">
            {pageInfo.title}
          </h1>
        </div>
      </div>

      {/* Middle: Quick Search Input */}
      <div className="hidden md:flex items-center max-w-sm w-full mx-4">
        <div className="relative w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search applications, entity, GST, PAN, or rules..."
            className="w-full pl-9 pr-8 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-800 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Right: Actions, Notifications & Reviewer Profile */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Backend mode pill */}
        <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border bg-slate-50 border-slate-200">
          <span className={`w-2 h-2 rounded-full ${backendStatus.connected ? 'bg-emerald-500' : 'bg-amber-500'}`} />
          <span className="text-slate-600">{backendStatus.connected ? 'FastAPI Connected' : 'Demo State'}</span>
        </div>

        {/* Notifications Drawer Toggle */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
            title="Compliance Alerts"
          >
            <Bell className="w-5 h-5" />
            {unreadNotificationCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full ring-2 ring-white animate-pulse" />
            )}
          </button>

          {/* Notifications Dropdown Drawer */}
          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-150">
              <div className="p-3.5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-slate-900 text-sm">System Alerts</span>
                  {unreadNotificationCount > 0 && (
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-blue-100 text-blue-700">
                      {unreadNotificationCount} new
                    </span>
                  )}
                </div>
                <button
                  onClick={markNotificationsAsRead}
                  className="text-xs text-blue-600 hover:text-blue-800 font-medium"
                >
                  Mark all as read
                </button>
              </div>

              <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                {notifications.map((notif) => (
                  <div
                    key={notif.id}
                    onClick={() => {
                      if (notif.linkTo) {
                        navigate(notif.linkTo);
                        setShowNotifications(false);
                      }
                    }}
                    className={`p-3.5 hover:bg-slate-50 transition-colors cursor-pointer flex items-start gap-3 ${
                      !notif.read ? 'bg-blue-50/40' : ''
                    }`}
                  >
                    <div className="mt-0.5">
                      {notif.type === 'alert' && <AlertTriangle className="w-4 h-4 text-amber-600" />}
                      {notif.type === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                      {notif.type === 'info' && <Info className="w-4 h-4 text-blue-600" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-slate-900 leading-tight">
                        {notif.title}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">
                        {notif.message}
                      </p>
                      <span className="text-[10px] text-slate-400 mt-1 inline-block">
                        {notif.timestamp}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-2 border-t border-slate-100 bg-slate-50 text-center">
                <Link
                  to="/audit"
                  onClick={() => setShowNotifications(false)}
                  className="text-xs text-slate-600 hover:text-blue-600 font-medium"
                >
                  View complete compliance audit trail &rarr;
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* User Reviewer Profile */}
        <div className="relative" ref={profileRef}>
          <button
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="flex items-center gap-2.5 p-1.5 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold ring-2 ring-blue-100">
              RV
            </div>
            <div className="hidden lg:block text-left">
              <p className="text-xs font-bold text-slate-900 leading-none">{userProfile.name}</p>
              <p className="text-[10px] text-slate-500 font-medium mt-0.5">{userProfile.role}</p>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden lg:block" />
          </button>

          {/* Profile Menu Dropdown */}
          {showProfileMenu && (
            <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-150">
              <div className="p-3.5 border-b border-slate-100 bg-slate-50">
                <p className="text-xs font-bold text-slate-900">{userProfile.name}</p>
                <p className="text-[11px] text-slate-500 truncate">{userProfile.email}</p>
                <div className="mt-2 inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-blue-100/70 text-blue-800 text-[10px] font-semibold">
                  <Shield className="w-3 h-3 text-blue-600" />
                  <span>{userProfile.badgeNumber}</span>
                </div>
              </div>

              <div className="p-1 text-xs text-slate-700">
                <Link
                  to="/settings"
                  onClick={() => setShowProfileMenu(false)}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-100 transition-colors"
                >
                  <User className="w-4 h-4 text-slate-400" />
                  <span>Reviewer Profile & Settings</span>
                </Link>
                <Link
                  to="/rules"
                  onClick={() => setShowProfileMenu(false)}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-100 transition-colors"
                >
                  <Shield className="w-4 h-4 text-slate-400" />
                  <span>Regulatory Catalog</span>
                </Link>
                <a
                  href="http://localhost:8000/docs"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between px-3 py-2 rounded-lg hover:bg-slate-100 transition-colors text-slate-700"
                >
                  <span className="flex items-center gap-2">
                    <ExternalLink className="w-4 h-4 text-slate-400" />
                    <span>FastAPI OpenAPI Docs</span>
                  </span>
                  <span className="text-[10px] bg-slate-200 text-slate-600 px-1.5 py-0.2 rounded font-mono">
                    :8000/docs
                  </span>
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
