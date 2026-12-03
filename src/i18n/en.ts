export const en = {
  app: {
    brand: 'AARVITH',
    systemName: 'Workforce Management',
    demoBanner: 'AARVITH UI Preview | sample data | Site Manager sees only the assigned site and its workers',
    supervisorDemoBanner: 'AARVITH UI Preview | sample data | Supervisor sees only assigned workers and authorized sites',
    phaseNotice: 'Phase 2 UI Preview • Live API connects in Phase 5',
  },
  roles: {
    site_manager: 'Site Manager',
    supervisor: 'Supervisor',
    admin: 'Admin / Boss',
  },
  nav: {
    siteManager: {
      dashboard: 'Dashboard',
      qrScanner: 'QR Scanner',
      myWorkers: 'My Workers',
      attendance: 'Attendance',
      tasks: 'Tasks',
      transportShift: 'Transport & Shift',
      reports: 'Reports',
    },
    supervisor: {
      dashboard: 'Supervisor Dashboard',
      workers: 'Assigned Workers',
      dailyAttendance: 'Daily Attendance',
      attendanceHistory: 'Attendance History',
      missingScans: 'Missing Scan Alerts',
      leaveRequests: 'Leave Requests',
      notifications: 'Notifications',
      profile: 'Profile',
    },
  },
  common: {
    loading: 'Loading...',
    noData: 'No records available',
    signOut: 'Sign out',
    notifications: 'Notifications',
    markAllRead: 'Mark all read',
    switchRoleDemo: 'Demo Role Switch',
  },
} as const;

export type TranslationDict = typeof en;
