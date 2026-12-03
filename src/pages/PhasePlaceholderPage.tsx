import React from 'react';
import { Hammer } from 'lucide-react';
import { StatusBadge } from '../components/common/StatusBadge';
import { SubNavTabs, SubTabItem } from '../components/common/SubNavTabs';

interface PhasePlaceholderPageProps {
  title: string;
  phase: string;
  description: string;
  tabs?: SubTabItem[];
}

export const PhasePlaceholderPage: React.FC<PhasePlaceholderPageProps> = ({
  title,
  phase,
  description,
  tabs,
}) => {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-navy-900">{title}</h1>
        <StatusBadge label={`Scheduled: ${phase}`} variant="info" />
      </div>
      {tabs && <SubNavTabs tabs={tabs} />}
      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-navy-800/10 text-navy-800">
          <Hammer className="h-6 w-6" />
        </div>
        <h2 className="mt-3 text-sm font-semibold text-navy-900">
          Route Shell Reserved for {phase}
        </h2>
        <p className="mx-auto mt-1 max-w-md text-xs text-slate-600">{description}</p>
      </div>
    </div>
  );
};
