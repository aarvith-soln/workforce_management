import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Check, Loader2, ScanLine } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { SubNavTabs } from '../../components/common/SubNavTabs';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { DemoBanner } from '../../components/common/DemoBanner';
import { QR_TABS } from './siteManagerTabs';
import { ScanEventType } from '../../types/attendance';
import { QrPrecheckWorker, attendanceService } from '../../services/attendanceService';
import { clearRecentQrScan, computeEphemeralScanKey } from '../../utils/qrUtils';

export interface ScanConfirmationLocationState {
  mode: ScanEventType;
  qrToken?: string;
  worker: QrPrecheckWorker;
  checks?: string[];
  isDemoPreview?: boolean;
}

export const ScanConfirmation: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as ScanConfirmationLocationState | null;
  const [submitting, setSubmitting] = useState(false);

  if (!state?.worker) {
    return (
      <div className="space-y-5">
        <PageHeader
          breadcrumb="Site Manager / QR Attendance / Scan Confirmation"
          title="Scan Confirmation"
        />
        <SubNavTabs tabs={QR_TABS} />
        <EmptyState
          title="No pending QR scan to confirm"
          description="Scan a worker's QR ID card or look up an assigned worker from the QR Scanner screen first."
          action={
            <Link to="/site-manager/qr-scanner">
              <Button variant="gold" size="sm">
                <ScanLine className="h-4 w-4" />
                Open QR Scanner
              </Button>
            </Link>
          }
        />
      </div>
    );
  }

  const { worker, mode, qrToken, checks = [], isDemoPreview = false } = state;
  const actionLabel = mode === 'check_out' ? 'CHECK-OUT' : 'CHECK-IN';
  const confirmButtonLabel = mode === 'check_out' ? 'Confirm check-out' : 'Confirm check-in';

  const handleConfirm = async () => {
    setSubmitting(true);
    const result = await attendanceService.confirmScan({
      qrToken,
      employeeId: worker.employeeId,
      eventType: mode,
      siteId: worker.siteId,
    });
    setSubmitting(false);

    navigate('/site-manager/scan-result', {
      state: {
        result: {
          ...result,
          workerName: result.workerName || worker.fullName,
          employeeCode: result.employeeCode || worker.employeeCode,
          siteName: result.siteName || worker.siteName,
        },
      },
    });
  };

  const handleCancel = () => {
    if (qrToken) {
      clearRecentQrScan(computeEphemeralScanKey(qrToken, mode, worker.siteId));
    }
    navigate('/site-manager/qr-scanner');
  };

  return (
    <div className="space-y-5">
      <PageHeader
        breadcrumb="Site Manager / QR Attendance / Scan Confirmation"
        title="Scan Confirmation"
        actions={
          <Button
            variant="secondary"
            size="sm"
            onClick={handleCancel}
          >
            Cancel
          </Button>
        }
      />

      <SubNavTabs tabs={QR_TABS} />

      {isDemoPreview && (
        <DemoBanner message="DEMO PREVIEW — Worker details come from local preview state. Confirming calls the backend API and will report Backend Unavailable until Phase 5." />
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <section className="lg:col-span-2 rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-6">
          <div className="flex items-center gap-4">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-[#e8eef7] text-xl font-bold text-navy-900">
              {worker.initials}
            </div>
            <div>
              <h2 className="text-xl font-bold text-navy-900">{worker.fullName}</h2>
              <p className="text-xs text-slate-500">
                Worker ID {worker.employeeCode} | {worker.designation}
              </p>
              <div className="mt-2">
                <StatusBadge
                  label={worker.isActive ? 'Active' : 'Inactive'}
                  variant={worker.isActive ? 'success' : 'danger'}
                />
              </div>
            </div>
          </div>

          <dl className="divide-y divide-slate-100 text-xs">
            <div className="grid grid-cols-3 py-2.5">
              <dt className="text-slate-500">Assigned site</dt>
              <dd className="col-span-2 font-semibold text-navy-900">{worker.siteName}</dd>
            </div>
            <div className="grid grid-cols-3 py-2.5">
              <dt className="text-slate-500">Team</dt>
              <dd className="col-span-2 font-semibold text-navy-900">{worker.team}</dd>
            </div>
            <div className="grid grid-cols-3 py-2.5">
              <dt className="text-slate-500">Shift</dt>
              <dd className="col-span-2 font-semibold text-navy-900">{worker.shiftLabel}</dd>
            </div>
            <div className="grid grid-cols-3 py-2.5">
              <dt className="text-slate-500">Current status</dt>
              <dd className="col-span-2 font-semibold text-amber-700">
                {worker.currentStatusLabel}
              </dd>
            </div>
          </dl>

          <div className="rounded-xl border border-brand-gold bg-brand-gold-soft px-4 py-3.5">
            <div className="text-sm font-bold text-navy-900">Action: {actionLabel}</div>
            <p className="mt-0.5 text-xs text-slate-600">
              Time is recorded by the server when you confirm.
            </p>
          </div>

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={submitting}
              onClick={handleCancel}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="gold"
              size="sm"
              disabled={submitting}
              onClick={() => void handleConfirm()}
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {submitting ? 'Recording...' : confirmButtonLabel}
            </Button>
          </div>
        </section>

        <aside className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-6">
          <div>
            <h2 className="text-base font-bold text-navy-900">Checks passed</h2>
            <ul className="mt-3 space-y-2.5 text-xs">
              {checks.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2 text-navy-900">
                  <span className="inline-flex items-center gap-0.5 font-bold text-emerald-700">
                    <Check className="h-3.5 w-3.5" />
                    OK
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="border-t border-slate-100 pt-4">
            <h3 className="text-sm font-bold text-navy-900">Warnings you may see instead</h3>
            <ul className="mt-2.5 space-y-1.5 text-xs text-amber-800">
              <li>- Already checked in</li>
              <li>- Not checked in (for check-out)</li>
              <li>- Wrong site</li>
              <li>- QR revoked or expired</li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
};
