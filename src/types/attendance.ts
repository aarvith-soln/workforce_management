export type ScanEventType = 'check_in' | 'check_out';
export type AttendanceStatus = 'present' | 'absent' | 'late' | 'half_day' | 'on_leave' | 'open';

export interface AttendanceEvent {
  id: string;
  employeeId: string;
  employeeCode: string;
  workerName: string;
  siteId: string;
  siteName: string;
  shiftId: string;
  eventType: ScanEventType;
  scannedAt: string;
  scannedByName: string;
  isValid: boolean;
  rejectionReason?: string;
}

export interface DailyAttendanceRecord {
  id: string;
  employeeId: string;
  employeeCode: string;
  workerName: string;
  trade: string;
  siteName: string;
  shiftName: string;
  checkInTime: string | null;
  checkOutTime: string | null;
  hoursWorked: string | null;
  status: AttendanceStatus;
}

export interface AttendanceException {
  id: string;
  employeeId: string;
  workerName: string;
  siteName: string;
  exceptionType: string;
  description: string;
  status: 'open' | 'resolved' | 'rejected';
  createdAt: string;
}
