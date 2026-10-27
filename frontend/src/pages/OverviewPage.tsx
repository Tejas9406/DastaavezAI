import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FileText,
  Clock,
  CheckCircle2,
  AlertTriangle,
  UploadCloud,
  ArrowRight,
  ShieldCheck,
  ChevronRight,
  Eye,
  Activity,
  Sparkles
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { StatCard } from '../components/common/StatCard';
import { StatusBadge } from '../components/common/StatusBadge';

export const OverviewPage: React.FC = () => {
  const { stats, applications, auditEvents } = useApp();
  const navigate = useNavigate();

  const recentApplications = applications.slice(0, 5);
  const priorityQueue = applications.filter(a => a.priority === 'high' || a.status === 'ATTENTION_REQUIRED').slice(0, 4);
  const recentActivity = auditEvents.slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Top Banner & Quick Actions */}
      <div className="bg-linear-to-r from-slate-900 via-slate-800 to-blue-950 rounded-2xl p-6 text-white shadow-md relative overflow-hidden border border-slate-700/60">
        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-blue-500/20 text-blue-300 border border-blue-400/30 text-xs font-semibold mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Smart India Hackathon 2026 &bull; Technical Demonstration</span>
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-white">
              Dastaavez AI Verification Engine
            </h2>
            <p className="text-slate-300 text-sm mt-1.5 max-w-2xl leading-relaxed">
              Automated document validation, multi-rule regulatory compliance verification, cross-document discrepancy detection, and evidence-backed audit reporting.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/upload"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs transition-all shadow-sm hover:shadow-blue-500/25"
            >
              <UploadCloud className="w-4 h-4" />
              <span>Upload Document Package</span>
            </Link>
            <Link
              to="/applications"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs transition-colors border border-slate-700"
            >
              <span>View All Applications</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Applications"
          value={stats.totalApplications}
          subtitle="Registered in system"
          icon={FileText}
          variant="blue"
          trend={{ value: '+14% this week', isPositive: true, label: 'vs last week' }}
          onClick={() => navigate('/applications')}
        />
        <StatCard
          title="Pending Reviews"
          value={stats.pendingReviews}
          subtitle="Awaiting reviewer action"
          icon={Clock}
          variant="amber"
          trend={{ value: '3 high priority', isPositive: false, label: 'in queue' }}
          onClick={() => navigate('/applications?status=PENDING')}
        />
        <StatCard
          title="Verified Applications"
          value={stats.verifiedApplications}
          subtitle="Passed compliance checks"
          icon={CheckCircle2}
          variant="emerald"
          trend={{ value: '98.2% pass rate', isPositive: true, label: 'audited' }}
          onClick={() => navigate('/applications?status=VERIFIED')}
        />
        <StatCard
          title="Requires Attention"
          value={stats.attentionRequired}
          subtitle="Discrepancies flagged"
          icon={AlertTriangle}
          variant="rose"
          trend={{ value: 'Immediate review', isPositive: false, label: 'needed' }}
          onClick={() => navigate('/applications?status=ATTENTION_REQUIRED')}
        />
      </div>

      {/* Visual Analytics Row: Review Trend & Category Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Trendline Chart Card (2 cols) */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200/80 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Applications Reviewed Over Time</h3>
              <p className="text-xs text-slate-500">7-day throughput & discrepancy detection velocity</p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-blue-50 text-blue-700 border border-blue-100">
              Avg Turnaround: 4.2h
            </span>
          </div>

          {/* SVG Trend Visualization */}
          <div className="relative pt-4 pb-2">
            <div className="h-44 w-full flex items-end justify-between gap-2 sm:gap-4 px-2">
              {stats.trend.map((point) => {
                const max = 40;
                const heightReviewed = Math.round((point.reviewed / max) * 100);
                const heightFlagged = Math.round((point.flagged / max) * 100);

                return (
                  <div key={point.date} className="flex-1 flex flex-col items-center gap-2 group">
                    <div className="w-full flex items-end justify-center gap-1.5 h-36">
                      {/* Flagged bar */}
                      <div
                        style={{ height: `${heightFlagged}%` }}
                        className="w-2.5 sm:w-3.5 bg-rose-400 rounded-t-sm group-hover:bg-rose-500 transition-all relative"
                        title={`${point.flagged} flagged`}
                      />
                      {/* Reviewed bar */}
                      <div
                        style={{ height: `${heightReviewed}%` }}
                        className="w-3.5 sm:w-6 bg-blue-600 rounded-t-sm group-hover:bg-blue-700 transition-all relative"
                        title={`${point.reviewed} verified/reviewed`}
                      />
                    </div>
                    <span className="text-[11px] font-semibold text-slate-500">{point.date}</span>
                  </div>
                );
              })}
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-center gap-6 text-xs text-slate-600">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-sm bg-blue-600" />
                <span>Reviewed &amp; Verified</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-sm bg-rose-400" />
                <span>Discrepancy / Action Required</span>
              </div>
            </div>
          </div>
        </div>

        {/* Category Compliance Distribution (1 col) */}
        <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-slate-900 text-sm">Regulatory Rule Category Breakdown</h3>
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
            </div>

            <div className="space-y-3.5">
              {stats.categoryDistribution.map((cat) => (
                <div key={cat.category} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700">{cat.category}</span>
                    <span className="font-bold text-slate-900">{cat.pass}% Pass</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden flex">
                    <div style={{ width: `${cat.pass}%` }} className="bg-emerald-500" title={`${cat.pass}% Pass`} />
                    <div style={{ width: `${cat.review}%` }} className="bg-amber-400" title={`${cat.review}% Review`} />
                    <div style={{ width: `${cat.fail}%` }} className="bg-rose-500" title={`${cat.fail}% Fail`} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500" /> Pass
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-400" /> Review
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-rose-500" /> Fail
            </span>
            <Link to="/evaluations" className="text-blue-600 font-semibold hover:underline">
              Rules &rarr;
            </Link>
          </div>
        </div>
      </div>

      {/* Main Two Column Row: Priority Review Queue & Recent Applications */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Applications Table (2 cols) */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Recent Applications</h3>
              <p className="text-xs text-slate-500">Latest submissions awaiting evaluation or sign-off</p>
            </div>
            <Link
              to="/applications"
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1"
            >
              <span>View all records</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200/70 text-slate-500 font-semibold uppercase tracking-wider">
                  <th className="py-3 px-4">Application ID</th>
                  <th className="py-3 px-4">Applicant / Entity</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-center">Score</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentApplications.map((app) => (
                  <tr key={app.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-semibold text-blue-600">
                      <Link to={`/applications/${app.id}`} className="hover:underline">
                        {app.applicationId}
                      </Link>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-slate-900">{app.applicant.organizationName}</p>
                      <p className="text-slate-400 text-[11px] truncate max-w-[180px]">{app.applicant.name}</p>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">{app.applicationType}</td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={app.status} size="sm" />
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <span className={`font-bold font-mono px-2 py-0.5 rounded ${
                        app.complianceScore >= 90
                          ? 'bg-emerald-50 text-emerald-700'
                          : app.complianceScore >= 70
                          ? 'bg-blue-50 text-blue-700'
                          : 'bg-rose-50 text-rose-700'
                      }`}>
                        {app.complianceScore}%
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <Link
                        to={`/review?appId=${app.id}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-100 hover:bg-blue-600 hover:text-white text-slate-700 transition-colors font-semibold text-[11px]"
                      >
                        <Eye className="w-3 h-3" />
                        <span>Review</span>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Priority Review Queue & Recent Activity (1 col) */}
        <div className="space-y-6">
          {/* Priority Queue Card */}
          <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-slate-900 text-sm">Priority Review Queue</h3>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-700">
                Action Required
              </span>
            </div>

            <div className="space-y-3">
              {priorityQueue.map((app) => (
                <div
                  key={app.id}
                  className="p-3 rounded-lg border border-slate-200/90 hover:border-blue-300 hover:bg-slate-50 transition-all flex items-start justify-between gap-3"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-slate-900">{app.applicationId}</span>
                      <StatusBadge status={app.status} size="sm" />
                    </div>
                    <p className="text-xs font-semibold text-slate-700 mt-1 truncate">
                      {app.applicant.organizationName}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">
                      {app.remarks || 'Under active reviewer evaluation.'}
                    </p>
                  </div>
                  <Link
                    to={`/review?appId=${app.id}`}
                    className="p-1.5 rounded-md bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white transition-colors"
                    title="Open Document Review"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </Link>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Audit Events Stream */}
          <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-slate-900 text-sm">Recent Audit Events</h3>
              <Activity className="w-4 h-4 text-slate-400" />
            </div>

            <div className="space-y-3">
              {recentActivity.map((evt) => (
                <div key={evt.id} className="text-xs border-l-2 border-blue-500 pl-3 py-0.5">
                  <div className="flex items-center justify-between text-slate-500 text-[11px]">
                    <span className="font-semibold text-slate-700">{evt.actor.name}</span>
                    <span>{new Date(evt.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                  <p className="font-medium text-slate-900 mt-0.5">{evt.action}</p>
                  <p className="text-slate-500 text-[11px] line-clamp-1 mt-0.5">{evt.details}</p>
                </div>
              ))}
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 text-center">
              <Link to="/audit" className="text-xs text-blue-600 font-semibold hover:underline">
                View full audit ledger &rarr;
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
