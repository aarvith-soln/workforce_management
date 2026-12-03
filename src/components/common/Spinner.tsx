import React from 'react';
import { Loader2 } from 'lucide-react';

export const Spinner: React.FC<{ label?: string }> = ({ label = 'Loading...' }) => {
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-8 text-slate-500">
      <Loader2 className="h-6 w-6 animate-spin text-brand-blue" />
      <span className="text-xs font-medium">{label}</span>
    </div>
  );
};
