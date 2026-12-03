import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  CameraOff,
  CheckCircle2,
  Copy,
  MapPinOff,
  ScanLine,
  ShieldX,
  WifiOff,
  XCircle,
} from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { SubNavTabs } from '../../components/common/SubNavTabs';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { StatusBadge } from '../../components/common/StatusBadge';
import { QR_TABS } from './siteManagerTabs';
import { ScanErrorCode, ScanFinalResult } from '../../services/attendanceService';

interface ScanResultLocationState {
  result?: ScanFinalResult;
}

const errorMeta: Record<
  ScanErrorCode,
  { border: string; badgeLabel: string; badgeVariant: 'danger' | 'warning'; icon: React.FC<{ className?: string }> }
> = {
  INVALID_QR: {
    border: 'border-red-300 bg-red-50/70',
    badgeLabel: 'Invalid QR',
    badgeVariant: 'danger',
    icon: XCircle,
  },
  REVOKED_QR: {
    border: 'border-red-300 bg-red-50/70',
    badgeLabel: 'QR Revoked',
    badgeVariant: 'danger',
    icon: ShieldX,
  },
  WRONG_SITE: {
    border: 'border-amber-300 bg-amber-50/70',
    badgeLabel: 'Wrong Site',
    badgeVariant: 'warning',
    icon: MapPinOff,
  },
  DUPLICATE_SCAN: {
    border: 'border-amber-300 bg-amber-50/70',
    badgeLabel: 'Duplicate Scan',
    badgeVariant: 'warning',
    icon: Copy,
  },
  UNAUTHORIZED_SITE: {
    border: 'border-red-300 bg-red-50/70',
    badgeLabel: 'Unauthorized Site',
    badgeVariant: 'danger',
    icon: ShieldX,
  },
  INVALID_SEQUENCE: {
    border: 'border-amber-300 bg-amber-50/70',
    badgeLabel: 'Invalid Sequence',
    badgeVariant: 'warning',
    icon: AlertTriangle,
  },
  CAMERA_ERROR: {
    border: 'border-red-300 bg-red-50/70',
    badgeLabel: 'Camera Error',
    badgeVariant: 'danger',
    icon: CameraOff,
  },
  NETWORK_UNAVAILABLE: {
    border: 'border-amber-300 bg-amber-50/70',
    badgeLabel: 'Backend Unavailable',
    badgeVariant: 'warning',
    icon: WifiOff,
  },
};

export const ScanResult: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as ScanResultLocationState | null;
  const result = state?.result;

  if (!result) {
    return (
      <div className="space-y-5">
        <PageHeader
          breadcrumb="Site Manager / QR Attendance / Scan Result"
          title="Scan Result"
          actions={
            <Button
              variant="gold"
              size="sm"
              onClick={() => navigate('/site-manager/qr-scanner')}
            >
              <ScanLine className="h-4 w-4" />
              Scan next worker
            </Button>
          }
        />
        <SubNavTabs tabs={QR_TABS} />
        <EmptyState
          title="No scan result to display"
          description="Start a scan on the QR Scanner screen. Only server-verified or explicit scan failure states appear here."
          action={
            <Link to="/site-manager/qr-scanner">
              <Button variant="gold" size="sm">
                Open QR Scanner
              </Button>
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <PageHeader
        breadcrumb="Site Manager / QR Attendance / Scan Result"
        title="Scan Result"
        actions={
          <Button
            variant="gold"
            size="sm"
            onClick={() => navigate('/site-manager/qr-scanner')}
          >
            <ScanLine className="h-4 w-4" />
            Scan next worker
          </Button>
        }
      />

      <SubNavTabs tabs={QR_TABS} />

      {result.outcome === 'SUCCESS' ? (
        <section className="rounded-xl border border-emerald-400 bg-emerald-50/80 p-6 shadow-sm">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-700" />
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-bold text-emerald-800">{result.title}</h2>
                  {result.isDemo && <StatusBadge label="DEMO" variant="warning" />}
                </div>
                <p className="mt-1 text-xs text-navy-900">
                  {result.workerName}, {result.employeeCode}, {result.siteName},{' '}
                  {result.serverTimestamp}
                </p>
              </div>
            </div>
            <div className="text-left sm:text-right text-xs text-slate-600">
              <div className="font-semibold text-navy-900">
                Event {result.eventId || '--'}
              </div>
              <div>
                {result.eventType === 'check_out'
                  ? 'Shift session completed'
                  : 'Session open until check-out'}
              </div>
            </div>
          </div>
        </section>
      ) : (
        (() => {
          const meta = errorMeta[result.outcome];
          const Icon = meta.icon;
          return (
            <section className={`rounded-xl border p-6 shadow-sm ${meta.border}`}>
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <Icon className="mt-0.5 h-6 w-6 shrink-0 text-navy-900" />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-bold text-navy-900">{result.title}</h2>
                      <StatusBadge label={meta.badgeLabel} variant={meta.badgeVariant} />
                    </div>
                    <p className="mt-1 text-xs text-slate-700">{result.message}</p>
                    {result.workerName && (
                      <p className="mt-1 text-xs font-medium text-navy-900">
                        Worker: {result.workerName} ({result.employeeCode || '--'})
                      </p>
                    )}
                    {result.sentToExceptions && (
                      <p className="mt-3 text-[11px] font-medium text-slate-600">
                        Sent to exception review
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </section>
          );
        })()
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <div className="flex flex-wrap gap-2">
          <Button
            variant="primary"
            size="sm"
            onClick={() => navigate('/site-manager/qr-scanner')}
          >
            Return to QR Scanner
          </Button>
          <Link to="/site-manager/scan-history">
            <Button variant="secondary" size="sm">
              View scan history
            </Button>
          </Link>
        </div>
        <Link to="/site-manager/daily-attendance">
          <Button variant="secondary" size="sm">
            View attendance
          </Button>
        </Link>
      </div>
    </div>
  );
};
