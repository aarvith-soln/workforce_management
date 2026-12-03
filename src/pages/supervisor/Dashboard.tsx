import React from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, FileCheck2, UserCheck, UserX, Users } from 'lucide-react';
import { StatCard } from '../../components/common/StatCard';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Button } from '../../components/common/Button';
import { DEMO_SUPERVISOR_SUMMARY } from '../../assets/demoData';
import { useAuth } from '../../hooks/useAuth';

export const SupervisorDashboard: React.FC = () => {
  const { user } = useAuth();
  const data = DEMO_SUPERVISOR_SUMMARY;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">Supervisor Dashboard</h1>
          <p className="text-xs text-slate-500">
            Authorized Scope: {user?.assignedSiteIds.length ?? 0} Site(s) • Demo Data
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link to="/supervisor/leave-requests">
            <Button variant="gold" size="sm">
              <FileCheck2 className="h-4 w-4" />
              Review Leave Requests
            </Button>
          </Link>
          <Link to="/supervisor/missing-scans">
            <Button variant="secondary" size="sm">
              Missing Scan Alerts
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard
          label="Total assigned workers (Demo)"
          value={data.totalAssignedWorkers}
          icon={Users}
        />
        <StatCard
          label="Present today (Demo)"
          value={data.presentToday}
          tone="success"
          icon={UserCheck}
        />
        <StatCard
          label="Absent today (Demo)"
          value={data.absentToday}
          tone="danger"
          icon={UserX}
        />
        <StatCard
          label="Missing scans (Demo)"
          value={data.missingScans}
          tone="warning"
          icon={AlertCircle}
        />
        <StatCard
          label="Pending leave requests (Demo)"
          value={data.pendingLeaveRequests}
          tone="info"
          icon={FileCheck2}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-navy-900">Attendance Alerts (Demo)</h2>
            <Link
              to="/supervisor/missing-scans"
              className="text-xs font-medium text-brand-blue hover:underline"
            >
              Inspect alerts &rarr;
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {data.alerts.map((alert) => (
              <div
                key={alert.id}
                className="flex items-start justify-between rounded-lg border border-slate-200 p-3"
              >
                <div>
                  <div className="text-xs font-semibold text-navy-900">
                    {alert.workerName} ({alert.employeeCode})
                  </div>
                  <div className="text-[11px] text-slate-500">{alert.siteName}</div>
                  <p className="mt-1 text-xs text-slate-700">{alert.issue}</p>
                </div>
                <StatusBadge
                  label={alert.severity === 'danger' ? 'Rejected Scan' : 'Missing Out'}
                  variant={alert.severity === 'danger' ? 'danger' : 'warning'}
                />
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-semibold text-navy-900">Recent Activities (Demo)</h2>
          <ul className="mt-4 divide-y divide-slate-100">
            {data.recentActivities.map((act) => (
              <li key={act.id} className="flex items-start gap-3 py-3 text-xs">
                <span className="w-16 shrink-0 font-mono text-slate-400">{act.time}</span>
                <span className="text-slate-700">{act.description}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
};
