import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  variant?: 'blue' | 'amber' | 'emerald' | 'rose' | 'default';
  trend?: {
    value: string;
    isPositive?: boolean;
    label: string;
  };
  onClick?: () => void;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  icon: Icon,
  variant = 'default',
  trend,
  onClick
}) => {
  const variantStyles = {
    blue: {
      bg: 'bg-blue-50 text-blue-700 border-blue-100',
      indicator: 'bg-blue-600',
      badgeBg: 'bg-blue-100 text-blue-800'
    },
    amber: {
      bg: 'bg-amber-50 text-amber-700 border-amber-100',
      indicator: 'bg-amber-500',
      badgeBg: 'bg-amber-100 text-amber-800'
    },
    emerald: {
      bg: 'bg-emerald-50 text-emerald-700 border-emerald-100',
      indicator: 'bg-emerald-600',
      badgeBg: 'bg-emerald-100 text-emerald-800'
    },
    rose: {
      bg: 'bg-rose-50 text-rose-700 border-rose-100',
      indicator: 'bg-rose-600',
      badgeBg: 'bg-rose-100 text-rose-800'
    },
    default: {
      bg: 'bg-slate-50 text-slate-700 border-slate-100',
      indicator: 'bg-slate-600',
      badgeBg: 'bg-slate-100 text-slate-800'
    }
  }[variant];

  return (
    <div
      onClick={onClick}
      className={`bg-white rounded-xl border border-slate-200/80 p-5 shadow-xs hover:shadow-md transition-all ${
        onClick ? 'cursor-pointer hover:border-blue-300' : ''
      }`}
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{title}</span>
        <div className={`p-2.5 rounded-lg border ${variantStyles.bg}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>

      <div className="mt-3 flex items-baseline gap-2">
        <span className="text-2xl font-bold tracking-tight text-slate-900">{value}</span>
        {subtitle && <span className="text-xs text-slate-500">{subtitle}</span>}
      </div>

      {trend && (
        <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
          <span className={`font-semibold ${trend.isPositive ? 'text-emerald-600' : 'text-slate-600'}`}>
            {trend.value}
          </span>
          <span className="text-slate-400">{trend.label}</span>
        </div>
      )}
    </div>
  );
};
