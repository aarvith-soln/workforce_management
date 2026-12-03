import React, { useState } from 'react';
import { Bell, LogOut, Menu, ShieldAlert, User as UserIcon } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useNotifications } from '../../hooks/useNotifications';
import { useTranslation } from '../../i18n';
import { UserRole } from '../../types/auth';

interface NavbarProps {
  onMenuToggle: () => void;
  breadcrumb: string;
}

export const Navbar: React.FC<NavbarProps> = ({ onMenuToggle, breadcrumb }) => {
  const { user, isDemoMode, signInDemo, signOut } = useAuth();
  const { unreadCount, drawerOpen, setDrawerOpen } = useNotifications();
  const { t } = useTranslation();
  const [profileOpen, setProfileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onMenuToggle}
          className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 md:hidden"
          aria-label="Open navigation"
        >
          <Menu className="h-5 w-5" />
        </button>
        <span className="truncate text-xs font-medium text-slate-500">{breadcrumb}</span>
      </div>

      <div className="flex items-center gap-3">
        {isDemoMode && user && (
          <div className="hidden sm:flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800">
            <ShieldAlert className="h-3.5 w-3.5" />
            <span>Demo Preview</span>
            <button
              type="button"
              onClick={() =>
                signInDemo(
                  user.role === UserRole.SITE_MANAGER ? 'supervisor' : 'site_manager'
                )
              }
              className="ml-1 underline hover:text-amber-950"
            >
              Switch to {user.role === UserRole.SITE_MANAGER ? 'Supervisor' : 'Site Manager'}
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={() => setDrawerOpen(!drawerOpen)}
          className="relative rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
          aria-label={t.common.notifications}
        >
          <Bell className="h-4 w-4" />
          {unreadCount > 0 && (
            <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-600 text-[10px] font-bold text-white">
              {unreadCount}
            </span>
          )}
        </button>

        <div className="relative">
          <button
            type="button"
            onClick={() => setProfileOpen((prev) => !prev)}
            className="flex items-center gap-2 rounded-lg border border-slate-200 px-2.5 py-1.5 text-left hover:bg-slate-50"
          >
            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-navy-800 text-xs font-semibold text-white">
              <UserIcon className="h-3.5 w-3.5" />
            </div>
            <div className="hidden md:block">
              <div className="text-xs font-semibold text-navy-900">
                {user?.displayName || 'User'}
              </div>
              <div className="text-[10px] text-slate-500">
                {user ? t.roles[user.role] : ''}
              </div>
            </div>
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-52 rounded-xl border border-slate-200 bg-white p-2 shadow-lg">
              <div className="border-b border-slate-100 px-3 py-2">
                <p className="text-xs font-semibold text-navy-900">{user?.displayName}</p>
                <p className="truncate text-[11px] text-slate-500">{user?.email}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  void signOut();
                }}
                className="mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>{t.common.signOut}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
