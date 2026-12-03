import React from 'react';
import { NavLink } from 'react-router-dom';
import { LucideIcon, X } from 'lucide-react';
import { useTranslation } from '../../i18n';

export interface NavItem {
  label: string;
  path: string;
  icon: LucideIcon;
  end?: boolean;
}

interface SidebarProps {
  roleLabel: string;
  siteLabel?: string;
  navItems: NavItem[];
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  roleLabel,
  siteLabel,
  navItems,
  isOpen,
  onClose,
}) => {
  const { t } = useTranslation();

  const content = (
    <div className="flex h-full w-64 flex-col border-l-4 border-brand-gold bg-navy-900 text-white">
      <div className="flex items-start justify-between px-5 pt-5 pb-4">
        <div>
          <div className="text-lg font-extrabold tracking-wide text-white">{t.app.brand}</div>
          <div className="mt-0.5 text-xs font-medium text-slate-300">{roleLabel}</div>
          {siteLabel && (
            <div className="mt-2 inline-block rounded bg-navy-800 px-2 py-0.5 text-[11px] text-slate-200">
              {siteLabel}
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1 text-slate-300 hover:bg-navy-800 md:hidden"
          aria-label="Close navigation"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-2" aria-label="Primary navigation">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.end}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors ${isActive
                  ? 'bg-gradient-to-r from-navy-700 to-brand-blue text-white shadow-sm'
                  : 'text-slate-200 hover:bg-navy-800 hover:text-white'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-navy-800 px-4 py-3 text-[11px] text-slate-400">
        {t.app.systemName}
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden md:block shrink-0">{content}</aside>
      {isOpen && (
        <div className="fixed inset-0 z-40 flex md:hidden">
          <div
            className="fixed inset-0 bg-navy-950/60"
            onClick={onClose}
            aria-hidden="true"
          />
          <aside className="relative z-50 h-full">{content}</aside>
        </div>
      )}
    </>
  );
};
