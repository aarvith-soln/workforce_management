import React from 'react';
import { Link } from 'react-router-dom';
import { ClipboardList, Clock, ScanLine, UserCheck, UserX, Users } from 'lucide-react';
import { StatCard } from '../../components/common/StatCard';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Button } from '../../components/common/Button';
import { PageHeader } from '../../components/common/PageHeader';
import { DemoBanner } from '../../components/common/DemoBanner';
import {
  DEMO_SCAN_HISTORY,
  DEMO_SITE_NOTIFICATIONS,
  DEMO_SITE_TASKS,
  DEMO_SITE_WORKERS,
} from '../../assets/siteManagerDemoData';
import { useAuth } from '../../hooks/useAuth';

export const SiteManagerDashboard: React.FC = () => {
  const { user } = useAuth();
  const assignedCount = DEMO_SITE_WORKERS.length;
  const presentCount = DEMO_SITE_WORKERS.filter(
    (w) => w.todayStatus === 'Present' || w.todayStatus === 'Late'
  ).length;
  const absentCount = DEMO_SITE_WORKERS.filter((w) => w.todayStatus === 'Absent').length;
  const activeTasksCount = DEMO_SITE_TASKS.filter((t) => t.status !== 'Done').length;

  return (
    <div className="space-y-5">
      <PageHeader
        breadcrumb={`Site Manager / Dashboard • ${user?.activeSiteName || 'Assigned Site'}`}
        title="Site Dashboard"
        actions={
          <Link to="/site-manager/qr-scanner">
            <Button variant="gold" size="sm">
              <ScanLine className="h-4 w-4" />
              Open QR Scanner
            </Button>
          </Link>
        }
      />

      <DemoBanner />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard label="Assigned workers (Demo)" value={assignedCount} icon={Users} />
        <StatCard label="Present today (Demo)" value={presentCount} tone="success" icon={UserCheck} />
        <StatCard label="Absent today (Demo)" value={absentCount} tone="danger" icon={UserX} />
        <StatCard label="Pending check-outs (Demo)" value={2} tone="warning" icon={Clock} />
        <StatCard label="Active tasks (Demo)" value={activeTasksCount} tone="info" icon={ClipboardList} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <section className="lg:col-span-2 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-navy-900">Recent scans</h2>
            <Link
              to="/site-manager/scan-history"
              className="text-xs font-medium text-brand-blue hover:underline"
            >
              View scan history &rarr;
            </Link>
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-[#edf2f9] text-xs font-semibold text-navy-900">
                  <th className="px-3 py-2.5">Time</th>
                  <th className="px-3 py-2.5">Worker</th>
                  <th className="px-3 py-2.5">Event</th>
                  <th className="px-3 py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {DEMO_SCAN_HISTORY.slice(0, 5).map((scan) => (
                  <tr key={scan.id} className="hover:bg-slate-50">
                    <td className="px-3 py-2.5 text-xs text-slate-600">{scan.time.slice(0, 5)}</td>
                    <td className="px-3 py-2.5 text-xs font-medium text-navy-900">
                      {scan.workerName}
                    </td>
                    <td className="px-3 py-2.5 text-xs text-slate-600">{scan.eventType}</td>
                    <td className="px-3 py-2.5">
                      <StatusBadge
                        label={scan.status}
                        variant={scan.status === 'Done' ? 'success' : 'danger'}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-navy-900">Site notifications</h2>
            <Link
              to="/site-manager/notifications"
              className="text-xs font-medium text-brand-blue hover:underline"
            >
              All &rarr;
            </Link>
          </div>
          <div className="mt-4 divide-y divide-slate-100">
            {DEMO_SITE_NOTIFICATIONS.slice(0, 4).map((n) => (
              <div key={n.id} className="py-3 first:pt-0 last:pb-0">
                <p className="text-xs font-medium text-navy-900">{n.title}</p>
                <span className="mt-0.5 block text-[11px] text-slate-500">
                  {n.subtitle} • {n.timeLabel}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
