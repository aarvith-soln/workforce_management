import axios from 'axios';
import api from './api';
import type { ScanEventType } from '../types/attendance';

export type ScanErrorCode =
  | 'INVALID_QR'
  | 'REVOKED_QR'
  | 'WRONG_SITE'
  | 'DUPLICATE_SCAN'
  | 'UNAUTHORIZED_SITE'
  | 'CAMERA_ERROR'
  | 'NETWORK_UNAVAILABLE'
  | 'INVALID_SEQUENCE';

export interface QrPrecheckWorker {
  employeeId: string;
  employeeCode: string;
  initials: string;
  fullName: string;
  designation: string;
  team: string;
  shiftLabel: string;
  siteId: string;
  siteName: string;
  currentStatusLabel: string;
  isActive: boolean;
  hasOpenSession: boolean;
}

export interface QrValidationRequest {
  qrToken: string;
  eventType: ScanEventType;
  siteId: string;
}

export type QrValidationResponse =
  | {
      status: 'READY_TO_CONFIRM';
      worker: QrPrecheckWorker;
      checks: string[];
      isDemoPreview?: boolean;
    }
  | {
      status: 'REJECTED';
      errorCode: ScanErrorCode;
      title: string;
      message: string;
      sentToExceptions: boolean;
    };

export interface QrConfirmRequest {
  qrToken?: string;
  employeeId: string;
  eventType: ScanEventType;
  siteId: string;
}

export interface ScanFinalResult {
  outcome: 'SUCCESS' | ScanErrorCode;
  eventId?: string;
  eventType: ScanEventType;
  workerName?: string;
  employeeCode?: string;
  siteName?: string;
  serverTimestamp?: string;
  title: string;
  message: string;
  sentToExceptions?: boolean;
  isDemo?: boolean;
}

interface BackendErrorPayload {
  code?: string;
  detail?: string;
  message?: string;
  sentToExceptions?: boolean;
}

function mapBackendErrorCode(code?: string, httpStatus?: number): ScanErrorCode {
  switch (code) {
    case 'INVALID_QR':
      return 'INVALID_QR';
    case 'REVOKED_QR':
      return 'REVOKED_QR';
    case 'WRONG_SITE':
      return 'WRONG_SITE';
    case 'DUPLICATE_SCAN':
      return 'DUPLICATE_SCAN';
    case 'UNAUTHORIZED_SITE':
      return 'UNAUTHORIZED_SITE';
    case 'INVALID_SEQUENCE':
      return 'INVALID_SEQUENCE';
    default:
      if (httpStatus === 403) return 'UNAUTHORIZED_SITE';
      if (httpStatus === 409) return 'DUPLICATE_SCAN';
      if (httpStatus === 400 || httpStatus === 422) return 'INVALID_QR';
      return 'NETWORK_UNAVAILABLE';
  }
}

function getTitleForErrorCode(code: ScanErrorCode): string {
  switch (code) {
    case 'INVALID_QR':
      return 'Invalid QR';
    case 'REVOKED_QR':
      return 'QR revoked';
    case 'WRONG_SITE':
      return 'Wrong site';
    case 'DUPLICATE_SCAN':
      return 'Duplicate scan';
    case 'UNAUTHORIZED_SITE':
      return 'Unauthorized site';
    case 'INVALID_SEQUENCE':
      return 'Invalid scan sequence';
    case 'CAMERA_ERROR':
      return 'Camera or scanning error';
    case 'NETWORK_UNAVAILABLE':
      return 'Network or backend unavailable';
  }
}

export const attendanceService = {
  async validateQrToken(payload: QrValidationRequest): Promise<QrValidationResponse> {
    try {
      const response = await api.post<{
        worker: QrPrecheckWorker;
        checks?: string[];
      }>('/attendance/validate-qr', payload);

      return {
        status: 'READY_TO_CONFIRM',
        worker: response.data.worker,
        checks: response.data.checks ?? [
          'QR token is valid and active',
          'Worker is assigned to this site',
          'No duplicate scan in the cooldown window',
        ],
      };
    } catch (err: unknown) {
      if (axios.isAxiosError<BackendErrorPayload>(err) && err.response) {
        const httpStatus = err.response.status;
        if (httpStatus === 404 || httpStatus >= 500) {
          return {
            status: 'REJECTED',
            errorCode: 'NETWORK_UNAVAILABLE',
            title: getTitleForErrorCode('NETWORK_UNAVAILABLE'),
            message:
              'Backend attendance validation endpoint is unavailable. No attendance record was saved.',
            sentToExceptions: false,
          };
        }
        const headerCode = err.response.headers?.['x-error-code'] as string | undefined;
        const body = err.response.data;
        const errorCode = mapBackendErrorCode(body?.code || headerCode, httpStatus);
        return {
          status: 'REJECTED',
          errorCode,
          title: getTitleForErrorCode(errorCode),
          message: body?.detail || body?.message || 'Scan could not be validated.',
          sentToExceptions: body?.sentToExceptions ?? true,
        };
      }

      return {
        status: 'REJECTED',
        errorCode: 'NETWORK_UNAVAILABLE',
        title: getTitleForErrorCode('NETWORK_UNAVAILABLE'),
        message:
          'Unable to reach the AARVITH backend server. No attendance record was saved.',
        sentToExceptions: false,
      };
    }
  },

  async confirmScan(payload: QrConfirmRequest): Promise<ScanFinalResult> {
    try {
      const response = await api.post<{
        eventId: string;
        workerName: string;
        employeeCode: string;
        siteName: string;
        serverTimestamp: string;
        eventType: ScanEventType;
      }>('/attendance/scan', payload);

      return {
        outcome: 'SUCCESS',
        eventId: response.data.eventId,
        eventType: response.data.eventType || payload.eventType,
        workerName: response.data.workerName,
        employeeCode: response.data.employeeCode,
        siteName: response.data.siteName,
        serverTimestamp: response.data.serverTimestamp,
        title:
          (response.data.eventType || payload.eventType) === 'check_out'
            ? 'Check-out recorded'
            : 'Check-in recorded',
        message: 'Verified and recorded by the backend server.',
      };
    } catch (err: unknown) {
      if (axios.isAxiosError<BackendErrorPayload>(err) && err.response) {
        const httpStatus = err.response.status;
        if (httpStatus === 404 || httpStatus >= 500) {
          return {
            outcome: 'NETWORK_UNAVAILABLE',
            eventType: payload.eventType,
            title: getTitleForErrorCode('NETWORK_UNAVAILABLE'),
            message:
              'Backend attendance recording service is unavailable. No attendance record was saved.',
            sentToExceptions: false,
          };
        }
        const headerCode = err.response.headers?.['x-error-code'] as string | undefined;
        const body = err.response.data;
        const errorCode = mapBackendErrorCode(body?.code || headerCode, httpStatus);
        return {
          outcome: errorCode,
          eventType: payload.eventType,
          title: getTitleForErrorCode(errorCode),
          message: body?.detail || body?.message || 'Attendance scan rejected by server.',
          sentToExceptions: body?.sentToExceptions ?? true,
        };
      }

      return {
        outcome: 'NETWORK_UNAVAILABLE',
        eventType: payload.eventType,
        title: getTitleForErrorCode('NETWORK_UNAVAILABLE'),
        message:
          'Cannot connect to the AARVITH backend server. No attendance record was saved.',
        sentToExceptions: false,
      };
    }
  },
};
