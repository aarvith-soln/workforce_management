import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Html5Qrcode } from 'html5-qrcode';
import {
  AlertTriangle,
  Camera,
  CameraOff,
  Loader2,
  Search,
  ShieldAlert,
} from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { SubNavTabs } from '../../components/common/SubNavTabs';
import { StatusBadge, BadgeVariant } from '../../components/common/StatusBadge';
import { Button } from '../../components/common/Button';
import { DemoBanner } from '../../components/common/DemoBanner';
import { QR_TABS } from './siteManagerTabs';
import { useAuth } from '../../hooks/useAuth';
import { ScanEventType } from '../../types/attendance';
import {
  computeEphemeralScanKey,
  hasRecentQrScan,
  recordRecentQrScan,
  validateQrTokenFormat,
} from '../../utils/qrUtils';
import { attendanceService } from '../../services/attendanceService';
import { DEMO_SITE_WORKERS } from '../../assets/siteManagerDemoData';

type CameraState =
  | 'idle'
  | 'requesting'
  | 'active'
  | 'permission_denied'
  | 'unavailable'
  | 'error';

const QR_READER_ELEMENT_ID = 'aarvith-qr-reader';

const cameraBadgeConfig: Record<CameraState, { label: string; variant: BadgeVariant }> = {
  idle: { label: 'Standby', variant: 'neutral' },
  requesting: { label: 'Requesting...', variant: 'info' },
  active: { label: 'Active', variant: 'success' },
  permission_denied: { label: 'Permission Denied', variant: 'danger' },
  unavailable: { label: 'Unavailable', variant: 'warning' },
  error: { label: 'Camera Error', variant: 'danger' },
};

export const QRScanner: React.FC = () => {
  const navigate = useNavigate();
  const { user, isDemoMode } = useAuth();
  const siteId = user?.activeSiteId || 'site_tuas_01';
  const siteName = user?.activeSiteName || 'Assigned Site';

  const [mode, setMode] = useState<ScanEventType>('check_in');
  const [cameraState, setCameraState] = useState<CameraState>('idle');
  const [cameraMessage, setCameraMessage] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [scanFeedback, setScanFeedback] = useState<{
    kind: 'invalid_format' | 'duplicate_guard';
    message: string;
  } | null>(null);

  const [manualQuery, setManualQuery] = useState('');
  const [manualFeedback, setManualFeedback] = useState<string | null>(null);

  const scannerRef = useRef<Html5Qrcode | null>(null);
  const processingRef = useRef(false);

  const stopCamera = useCallback(async () => {
    const instance = scannerRef.current;
    scannerRef.current = null;
    if (instance) {
      try {
        await instance.stop();
      } catch {
        // Ignore stop errors if stream was already stopped
      }
      try {
        instance.clear();
      } catch {
        // Ignore clear errors
      }
    }
    setCameraState((prev) =>
      prev === 'permission_denied' || prev === 'unavailable' || prev === 'error'
        ? prev
        : 'idle'
    );
  }, []);

  useEffect(() => {
    return () => {
      void stopCamera();
    };
  }, [stopCamera]);

  const handleDecodedToken = useCallback(
    async (rawDecodedText: string) => {
      if (processingRef.current) return;

      const formatCheck = validateQrTokenFormat(rawDecodedText);
      if (!formatCheck.valid || !formatCheck.sanitizedToken) {
        setScanFeedback({
          kind: 'invalid_format',
          message: formatCheck.reason || 'Invalid QR code format.',
        });
        return;
      }

      const token = formatCheck.sanitizedToken;
      const scanKey = computeEphemeralScanKey(token, mode, siteId);

      if (hasRecentQrScan(scanKey)) {
        setScanFeedback({
          kind: 'duplicate_guard',
          message:
            'Duplicate scan prevented: this worker QR card was already scanned within the last 60 seconds.',
        });
        return;
      }

      setScanFeedback(null);
      processingRef.current = true;
      setProcessing(true);

      await stopCamera();

      const validation = await attendanceService.validateQrToken({
        qrToken: token,
        eventType: mode,
        siteId,
      });

      processingRef.current = false;
      setProcessing(false);

      if (validation.status === 'READY_TO_CONFIRM') {
        recordRecentQrScan(scanKey);
        navigate('/site-manager/scan-confirmation', {
          state: {
            mode,
            qrToken: token,
            worker: validation.worker,
            checks: validation.checks,
            isDemoPreview: validation.isDemoPreview ?? false,
          },
        });
        return;
      }

      navigate('/site-manager/scan-result', {
        state: {
          result: {
            outcome: validation.errorCode,
            eventType: mode,
            siteName,
            title: validation.title,
            message: validation.message,
            sentToExceptions: validation.sentToExceptions,
          },
        },
      });
    },
    [mode, navigate, siteId, siteName, stopCamera]
  );

  const startCamera = useCallback(async () => {
    setScanFeedback(null);
    setCameraMessage(null);

    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      typeof navigator.mediaDevices.getUserMedia !== 'function'
    ) {
      setCameraState('unavailable');
      setCameraMessage(
        'Camera hardware or browser media API is unavailable on this device.'
      );
      return;
    }

    setCameraState('requesting');

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      stream.getTracks().forEach((track) => track.stop());
    } catch (err: unknown) {
      const domErr = err as { name?: string };
      if (domErr?.name === 'NotAllowedError' || domErr?.name === 'PermissionDeniedError') {
        setCameraState('permission_denied');
        setCameraMessage(
          'Camera permission was denied. Enable camera access in browser settings and retry.'
        );
      } else if (domErr?.name === 'NotFoundError' || domErr?.name === 'DevicesNotFoundError') {
        setCameraState('unavailable');
        setCameraMessage('No camera device was found on this device.');
      } else {
        setCameraState('error');
        setCameraMessage('Unable to initialize device camera.');
      }
      return;
    }

    try {
      setCameraState('active');
      const qrScanner = new Html5Qrcode(QR_READER_ELEMENT_ID, { verbose: false });
      scannerRef.current = qrScanner;
      await qrScanner.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 220, height: 220 } },
        (decodedText) => {
          void handleDecodedToken(decodedText);
        },
        () => {
          // Ignore per-frame decode misses while camera is scanning
        }
      );
    } catch {
      scannerRef.current = null;
      setCameraState('error');
      setCameraMessage('Camera stream failed to start QR reader.');
    }
  }, [handleDecodedToken]);

  const handleManualLookup = (e: React.FormEvent) => {
    e.preventDefault();
    setManualFeedback(null);
    const q = manualQuery.trim().toLowerCase();
    if (!q) {
      setManualFeedback('Enter a worker ID or name assigned to this site.');
      return;
    }

    if (!isDemoMode) {
      setManualFeedback(
        'Live worker lookup requires backend API connection (Phase 5). Scan a worker QR card or enable Demo Preview.'
      );
      return;
    }

    const match = DEMO_SITE_WORKERS.find(
      (w) =>
        w.employeeCode.toLowerCase() === q ||
        w.fullName.toLowerCase().includes(q)
    );

    if (!match) {
      setManualFeedback(`No assigned worker matching "${manualQuery.trim()}" found at ${siteName}.`);
      return;
    }

    navigate('/site-manager/scan-confirmation', {
      state: {
        mode,
        isDemoPreview: true,
        worker: {
          employeeId: match.id,
          employeeCode: match.employeeCode,
          initials: match.initials,
          fullName: match.fullName,
          designation: match.designation,
          team: match.team,
          shiftLabel: match.shiftHours,
          siteId,
          siteName,
          currentStatusLabel: match.checkedInLabel,
          isActive: match.todayStatus !== 'Absent',
          hasOpenSession: match.todayStatus === 'Present' || match.todayStatus === 'Late',
        },
        checks: [
          'DEMO PREVIEW: Worker selected via manual search (no QR token scanned)',
          `Worker assigned to ${siteName}`,
        ],
      },
    });
  };

  const badge = cameraBadgeConfig[cameraState];

  return (
    <div className="space-y-5">
      <PageHeader
        breadcrumb="Site Manager / QR Attendance / Scanner"
        title="QR Scanner"
        actions={
          <Link to="/site-manager/scan-history">
            <Button variant="secondary" size="sm">
              Scan History
            </Button>
          </Link>
        }
      />

      <SubNavTabs tabs={QR_TABS} />

      <DemoBanner message="Phase 3 QR Attendance UI — Camera scanning is active. Server-side Argon2 token verification and Turso persistence connect in Phase 5." />

      <div className="flex items-center gap-2" role="group" aria-label="Attendance scan mode">
        <button
          type="button"
          onClick={() => {
            setMode('check_in');
            setScanFeedback(null);
          }}
          className={`rounded-full px-6 py-2 text-xs font-semibold transition-colors ${
            mode === 'check_in'
              ? 'bg-navy-900 text-white shadow-sm'
              : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
          }`}
        >
          Check-in
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('check_out');
            setScanFeedback(null);
          }}
          className={`rounded-full px-6 py-2 text-xs font-semibold transition-colors ${
            mode === 'check_out'
              ? 'bg-navy-900 text-white shadow-sm'
              : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
          }`}
        >
          Check-out
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-3">
          <div className="relative flex min-h-[360px] flex-col items-center justify-center overflow-hidden rounded-2xl bg-navy-950 p-6 text-white shadow-sm">
            {processing ? (
              <div className="flex flex-col items-center gap-3 text-center">
                <Loader2 className="h-10 w-10 animate-spin text-brand-gold" />
                <p className="text-sm font-semibold">Validating QR token with backend...</p>
                <p className="text-xs text-slate-300">
                  Verifying site assignment and duplicate scan rules
                </p>
              </div>
            ) : (
              <>
                <div
                  id={QR_READER_ELEMENT_ID}
                  className={cameraState === 'active' ? 'w-full max-w-md overflow-hidden rounded-xl' : 'hidden'}
                />

                {cameraState !== 'active' && (
                  <div className="relative flex h-56 w-56 flex-col items-center justify-center">
                    <span className="absolute top-0 left-0 h-8 w-8 border-t-2 border-l-2 border-brand-gold" />
                    <span className="absolute top-0 right-0 h-8 w-8 border-t-2 border-r-2 border-brand-gold" />
                    <span className="absolute bottom-0 left-0 h-8 w-8 border-b-2 border-l-2 border-brand-gold" />
                    <span className="absolute bottom-0 right-0 h-8 w-8 border-b-2 border-r-2 border-brand-gold" />
                    <div className="h-0.5 w-44 bg-teal-400/70" />

                    <div className="mt-5 text-center px-3">
                      {cameraState === 'requesting' ? (
                        <div className="flex flex-col items-center gap-2">
                          <Loader2 className="h-6 w-6 animate-spin text-brand-gold" />
                          <span className="text-xs text-slate-200">
                            Requesting camera permission...
                          </span>
                        </div>
                      ) : cameraState === 'permission_denied' ||
                        cameraState === 'unavailable' ||
                        cameraState === 'error' ? (
                        <div className="flex flex-col items-center gap-2">
                          <CameraOff className="h-6 w-6 text-red-400" />
                          <span className="text-xs text-red-200">{cameraMessage}</span>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-300">
                          Camera is paused. Start camera to scan a worker&apos;s QR ID card.
                        </span>
                      )}
                    </div>
                  </div>
                )}

                <p className="mt-4 text-xs text-slate-300">
                  Camera preview, point at the worker&apos;s QR ID card
                </p>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {cameraState !== 'active' ? (
              <Button
                type="button"
                variant="primary"
                disabled={processing || cameraState === 'requesting'}
                onClick={() => void startCamera()}
              >
                <Camera className="h-4 w-4" />
                {cameraState === 'permission_denied' || cameraState === 'error'
                  ? 'Retry Camera'
                  : 'Start Camera'}
              </Button>
            ) : (
              <Button
                type="button"
                variant="secondary"
                onClick={() => void stopCamera()}
              >
                <CameraOff className="h-4 w-4" />
                Stop Camera
              </Button>
            )}
          </div>

          {scanFeedback && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-900"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              <div>
                <p className="font-semibold">
                  {scanFeedback.kind === 'duplicate_guard'
                    ? 'Duplicate Scan Prevented'
                    : 'Invalid QR Format'}
                </p>
                <p className="mt-0.5">{scanFeedback.message}</p>
              </div>
            </div>
          )}
        </div>

        <aside className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
          <div>
            <h2 className="text-base font-bold text-navy-900">Manual worker search</h2>
            <form onSubmit={handleManualLookup} className="mt-3 space-y-3">
              <div>
                <label htmlFor="manual-worker-search" className="block text-xs font-semibold text-navy-900">
                  Worker ID or name
                </label>
                <input
                  id="manual-worker-search"
                  type="text"
                  value={manualQuery}
                  onChange={(e) => setManualQuery(e.target.value)}
                  placeholder="W-0142"
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:border-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue/20"
                />
              </div>
              <div className="flex justify-end">
                <Button type="submit" variant="primary" size="sm">
                  <Search className="h-3.5 w-3.5" />
                  Find worker
                </Button>
              </div>
            </form>
            {manualFeedback && (
              <p className="mt-2 text-xs text-red-600" role="status">
                {manualFeedback}
              </p>
            )}
          </div>

          <div className="flex items-center justify-between border-t border-slate-100 pt-4">
            <span className="text-xs font-semibold text-navy-900">Camera permission</span>
            <StatusBadge label={badge.label} variant={badge.variant} />
          </div>

          <p className="text-xs leading-relaxed text-slate-600">
            The scanner uses this device&apos;s camera. Workers present their own QR ID card. They
            never scan themselves.
          </p>

          <div className="flex items-start gap-2 rounded-lg bg-amber-50 p-3 text-xs font-semibold text-amber-800">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
            <span>Only workers assigned to {siteName} are accepted.</span>
          </div>
        </aside>
      </div>
    </div>
  );
};
