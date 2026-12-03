import React, { useMemo, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import {
  CalendarCheck,
  ClipboardList,
  FileBarChart,
  LayoutDashboard,
  ScanLine,
  Truck,
  Users,
} from 'lucide-react';
import { Sidebar, NavItem } from '../components/layout/Sidebar';
import { Navbar } from '../components/layout/Navbar';
import { NotificationDrawer } from '../components/layout/NotificationDrawer';
import { useAuth } from '../hooks/useAuth';
import { useTranslation } from '../i18n';

const BREADCRUMB_MAP: Array<{ prefix: string; label: string }> = [
  { prefix: '/site-manager/qr-scanner', label: 'Site Manager / QR Attendance / Scanner' },
  { prefix: '/site-manager/scan-confirmation', label: 'Site Manager / QR Attendance / Scan Confirmation' },
  { prefix: '/site-manager/scan-result', label: 'Site Manager / QR Attendance / Scan Result' },
  { prefix: '/site-manager/scan-history', label: 'Site Manager / QR Attendance / Scan History' },
  { prefix: '/site-manager/workers/', label: 'Site Manager / My Workers / Worker Profile' },
  { prefix: '/site-manager/workers', label: 'Site Manager / My Workers / Assigned Workers' },
  { prefix: '/site-manager/daily-attendance', label: 'Site Manager / Attendance / Daily' },
  { prefix: '/site-manager/monthly-attendance', label: 'Site Manager / Attendance / Monthly' },
  { prefix: '/site-manager/issues', label: 'Site Manager / Attendance / Issue Reporting' },
  { prefix: '/site-manager/tasks/', label: 'Site Manager / Tasks / Task Details' },
  { prefix: '/site-manager/tasks', label: 'Site Manager / Tasks / Assigned Tasks' },
  { prefix: '/site-manager/transport', label: 'Site Manager / Transport & Shift / Transport' },
  { prefix: '/site-manager/shifts', label: 'Site Manager / Transport & Shift / Shift & Deployment' },
  { prefix: '/site-manager/reports/attendance', label: 'Site Manager / Reports / Site Attendance Report' },
  { prefix: '/site-manager/reports/activity', label: 'Site Manager / Reports / Site Activity Report' },
  { prefix: '/site-manager/notifications', label: 'Site Manager / Reports / Notifications' },
];

export const SiteManagerLayout: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user } = useAuth();
  const { t } = useTranslation();
  const location = useLocation();

  const breadcrumb = useMemo(() => {
    if (location.pathname === '/site-manager') return 'Site Manager / Dashboard';
    const match = BREADCRUMB_MAP.find((item) => location.pathname.startsWith(item.prefix));
    return match ? match.label : `Site Manager / ${user?.activeSiteName || 'Workspace'}`;
  }, [location.pathname, user?.activeSiteName]);

  const navItems: NavItem[] = [
    {
      label: t.nav.siteManager.dashboard,
      path: '/site-manager',
      icon: LayoutDashboard,
      end: true,
    },
    {
      label: t.nav.siteManager.qrScanner,
      path: '/site-manager/qr-scanner',
      icon: ScanLine,
      matchPrefixes: [
        '/site-manager/qr-scanner',
        '/site-manager/scan-confirmation',
        '/site-manager/scan-result',
        '/site-manager/scan-history',
      ],
    },
    {
      label: t.nav.siteManager.myWorkers,
      path: '/site-manager/workers',
      icon: Users,
      matchPrefixes: ['/site-manager/workers'],
    },
    {
      label: t.nav.siteManager.attendance,
      path: '/site-manager/daily-attendance',
      icon: CalendarCheck,
      matchPrefixes: [
        '/site-manager/daily-attendance',
        '/site-manager/monthly-attendance',
        '/site-manager/issues',
      ],
    },
    {
      label: t.nav.siteManager.tasks,
      path: '/site-manager/tasks',
      icon: ClipboardList,
      matchPrefixes: ['/site-manager/tasks'],
    },
    {
      label: t.nav.siteManager.transportShift,
      path: '/site-manager/transport',
      icon: Truck,
      matchPrefixes: ['/site-manager/transport', '/site-manager/shifts'],
    },
    {
      label: t.nav.siteManager.reports,
      path: '/site-manager/reports/attendance',
      icon: FileBarChart,
      matchPrefixes: ['/site-manager/reports', '/site-manager/notifications'],
    },
  ];

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      <Sidebar
        roleLabel={t.roles.site_manager}
        siteLabel={`Site: ${user?.activeSiteName || 'Assigned Site'}`}
        navItems={navItems}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <Navbar onMenuToggle={() => setSidebarOpen(true)} breadcrumb={breadcrumb} />
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          <Outlet />
        </main>
        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-white px-6 py-2 text-[11px] text-slate-500">
          <span>{t.app.demoBanner}</span>
          <span>Part 2B: Site Manager</span>
        </footer>
      </div>
      <NotificationDrawer />
    </div>
  );
};
