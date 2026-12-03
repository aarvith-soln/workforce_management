import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import {
  AlertCircle,
  Bell,
  CalendarCheck,
  CalendarClock,
  FileCheck2,
  LayoutDashboard,
  UserCheck,
  Users,
} from 'lucide-react';
import { Sidebar, NavItem } from '../components/layout/Sidebar';
import { Navbar } from '../components/layout/Navbar';
import { NotificationDrawer } from '../components/layout/NotificationDrawer';
import { useAuth } from '../hooks/useAuth';
import { useTranslation } from '../i18n';

export const SupervisorLayout: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user } = useAuth();
  const { t } = useTranslation();

  const navItems: NavItem[] = [
    { label: t.nav.supervisor.dashboard, path: '/supervisor', icon: LayoutDashboard, end: true },
    { label: t.nav.supervisor.workers, path: '/supervisor/workers', icon: Users },
    { label: t.nav.supervisor.dailyAttendance, path: '/supervisor/daily-attendance', icon: CalendarCheck },
    { label: t.nav.supervisor.attendanceHistory, path: '/supervisor/attendance-history', icon: CalendarClock },
    { label: t.nav.supervisor.missingScans, path: '/supervisor/missing-scans', icon: AlertCircle },
    { label: t.nav.supervisor.leaveRequests, path: '/supervisor/leave-requests', icon: FileCheck2 },
    { label: t.nav.supervisor.notifications, path: '/supervisor/notifications', icon: Bell },
    { label: t.nav.supervisor.profile, path: '/supervisor/profile', icon: UserCheck },
  ];

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      <Sidebar
        roleLabel={t.roles.supervisor}
        siteLabel={
          user?.assignedSiteIds.length
            ? `${user.assignedSiteIds.length} Assigned Site(s)`
            : 'Assigned Sites'
        }
        navItems={navItems}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <Navbar
          onMenuToggle={() => setSidebarOpen(true)}
          breadcrumb={`Supervisor / ${user?.activeSiteName || 'Assigned Scope'}`}
        />
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          <Outlet />
        </main>
        <footer className="flex items-center justify-between border-t border-slate-200 bg-white px-6 py-2 text-[11px] text-slate-500">
          <span>{t.app.demoBanner}</span>
          <span>{t.app.phaseNotice}</span>
        </footer>
      </div>
      <NotificationDrawer />
    </div>
  );
};
