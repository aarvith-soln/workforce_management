import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: string | number;
  subtext?: string;
  tone?: 'default' | 'success' | 'danger' | 'warning' | 'info';
  icon?: LucideIcon;
}

const toneValueClass: Record<NonNullable<StatCardProps['tone']>, string> = {
  default: 'text-navy-900',
  success: 'text-emerald-700',
  danger: 'text-red-600',
  warning: 'text-amber-600',
  info: 'text-blue-700',
};

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  subtext,
  tone = 'default',
  icon: Icon,
}) => {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between">
        <span className="text-xs font-medium text-slate-500">{label}</span>
        {Icon && <Icon className="h-4 w-4 text-slate-400" />}
      </div>
      <div className={`mt-2 text-2xl font-bold tracking-tight ${toneValueClass[tone]}`}>
        {value}
      </div>
      {subtext && <p className="mt-1 text-xs text-slate-500">{subtext}</p>}
    </div>
  );
};
