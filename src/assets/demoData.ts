import { AuthUser, UserRole } from '../types/auth';

export const DEMO_USERS: Record<'site_manager' | 'supervisor', AuthUser> = {
  site_manager: {
    uid: 'demo-sm-001',
    email: 'v.raman@aarvith-demo.local',
    displayName: 'V. Raman (Demo)',
    role: UserRole.SITE_MANAGER,
    assignedSiteIds: ['site_tuas_01'],
    activeSiteId: 'site_tuas_01',
    activeSiteName: 'Tuas South Yard - Dock 3',
    permissions: {
      canViewLeave: false,
      canApproveLeave: false,
      canRejectLeave: false,
      canRequestCorrection: true,
    },
  },
  supervisor: {
    uid: 'demo-sup-001',
    email: 'm.suresh@aarvith-demo.local',
    displayName: 'M. Suresh (Demo)',
    role: UserRole.SUPERVISOR,
    assignedSiteIds: ['site_tuas_01', 'site_jurong_02'],
    activeSiteId: 'site_tuas_01',
    activeSiteName: 'Tuas South Yard - Dock 3',
    permissions: {
      canViewLeave: true,
      canApproveLeave: true,
      canRejectLeave: true,
      canRequestCorrection: true,
    },
  },
};

export const DEMO_SITE_MANAGER_SUMMARY = {
  assignedWorkers: 84,
  presentToday: 76,
  absentToday: 5,
  pendingCheckOuts: 3,
  activeTasks: 6,
  recentScans: [
    {
      id: 'EV-9041',
      time: '07:58',
      workerName: 'Ravi Kumar',
      employeeCode: 'W-0142',
      eventType: 'Check-in',
      status: 'Done',
    },
    {
      id: 'EV-9040',
      time: '07:55',
      workerName: 'Mohammed Ali',
      employeeCode: 'W-0173',
      eventType: 'Check-in',
      status: 'Done',
    },
    {
      id: 'EV-9039',
      time: '07:54',
      workerName: 'Unknown QR',
      employeeCode: '--',
      eventType: 'Check-in',
      status: 'Rejected',
    },
    {
      id: 'EV-9038',
      time: '07:49',
      workerName: 'Karthik Arun',
      employeeCode: 'W-0201',
      eventType: 'Check-in',
      status: 'Done',
    },
  ],
  notifications: [
    {
      id: 'notif-sm-1',
      title: 'Missing check-out flagged (Demo)',
      body: '1 worker from yesterday evening shift has no check-out scan.',
      time: '12 min ago',
      unread: true,
    },
    {
      id: 'notif-sm-2',
      title: 'Shift roster published (Demo)',
      body: 'Day Shift (08:00–17:00) active for Tuas South Yard - Dock 3.',
      time: '1 hr ago',
      unread: false,
    },
  ],
};

export const DEMO_SUPERVISOR_SUMMARY = {
  totalAssignedWorkers: 42,
  presentToday: 37,
  absentToday: 3,
  missingScans: 2,
  pendingLeaveRequests: 4,
  alerts: [
    {
      id: 'ALT-101',
      workerName: 'Karthik Arun',
      employeeCode: 'W-0201',
      siteName: 'Tuas South Yard - Dock 3',
      issue: 'Missing check-out (Yesterday 17:00 shift)',
      severity: 'warning',
    },
    {
      id: 'ALT-102',
      workerName: 'Suresh B',
      employeeCode: 'W-0219',
      siteName: 'Jurong West Marine - Berth 2',
      issue: 'Duplicate check-in attempt rejected',
      severity: 'danger',
    },
  ],
  recentActivities: [
    {
      id: 'ACT-1',
      time: '08:15',
      description: 'Leave request submitted by Arjun J (Annual, 2 days)',
    },
    {
      id: 'ACT-2',
      time: '07:58',
      description: '37 of 42 assigned workers checked in across 2 sites',
    },
    {
      id: 'ACT-3',
      time: 'Yesterday',
      description: 'Correction request COR-2041 forwarded for Admin review',
    },
  ],
};
