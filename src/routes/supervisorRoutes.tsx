import { RouteObject } from 'react-router-dom';
import { SupervisorLayout } from '../layouts/SupervisorLayout';
import { SupervisorDashboard } from '../pages/supervisor/Dashboard';
import { PhasePlaceholderPage } from '../pages/PhasePlaceholderPage';

export const supervisorRoutes: RouteObject = {
  path: '/supervisor',
  element: <SupervisorLayout />,
  children: [
    { index: true, element: <SupervisorDashboard /> },
    {
      path: 'workers',
      element: (
        <PhasePlaceholderPage
          title="Assigned Workers"
          phase="Phase 4"
          description="Workers across sites authorized for this supervisor."
        />
      ),
    },
    {
      path: 'workers/:workerId',
      element: (
        <PhasePlaceholderPage
          title="Worker Details"
          phase="Phase 4"
          description="Assigned worker profile and attendance summary."
        />
      ),
    },
    {
      path: 'daily-attendance',
      element: (
        <PhasePlaceholderPage
          title="Daily Attendance"
          phase="Phase 4"
          description="Today's attendance status for assigned workers."
        />
      ),
    },
    {
      path: 'attendance-history',
      element: (
        <PhasePlaceholderPage
          title="Attendance History"
          phase="Phase 4"
          description="Filterable historical attendance records for assigned workers."
        />
      ),
    },
    {
      path: 'missing-scans',
      element: (
        <PhasePlaceholderPage
          title="Missing Scan Alerts"
          phase="Phase 4"
          description="Flagged missing check-outs and rejected scan exceptions."
        />
      ),
    },
    {
      path: 'leave-requests',
      element: (
        <PhasePlaceholderPage
          title="Leave Requests"
          phase="Phase 4"
          description="Leave requests submitted by assigned workers (gated by can_view_leave)."
        />
      ),
    },
    {
      path: 'leave-requests/:requestId',
      element: (
        <PhasePlaceholderPage
          title="Leave Request Details"
          phase="Phase 4"
          description="Detailed leave dates, reason, and audit trail."
        />
      ),
    },
    {
      path: 'leave-requests/:requestId/action',
      element: (
        <PhasePlaceholderPage
          title="Leave Approval / Rejection"
          phase="Phase 4"
          description="Approve or reject leave requests when backend permission allows."
        />
      ),
    },
    {
      path: 'notifications',
      element: (
        <PhasePlaceholderPage
          title="Supervisor Notifications"
          phase="Phase 4"
          description="In-app notification history for supervisor alerts."
        />
      ),
    },
    {
      path: 'profile',
      element: (
        <PhasePlaceholderPage
          title="Supervisor Profile"
          phase="Phase 4"
          description="Supervisor profile, assigned sites, and granular permission summary."
        />
      ),
    },
  ],
};
