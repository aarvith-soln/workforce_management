import { RouteObject } from 'react-router-dom';
import { SiteManagerLayout } from '../layouts/SiteManagerLayout';
import { SiteManagerDashboard } from '../pages/site-manager/Dashboard';
import { QRScanner } from '../pages/site-manager/QRScanner';
import { ScanConfirmation } from '../pages/site-manager/ScanConfirmation';
import { ScanResult } from '../pages/site-manager/ScanResult';
import { ScanHistory } from '../pages/site-manager/ScanHistory';
import { AssignedWorkers } from '../pages/site-manager/AssignedWorkers';
import { WorkerDetails } from '../pages/site-manager/WorkerDetails';
import { WorkerAttendanceLog } from '../pages/site-manager/WorkerAttendanceLog';
import { DailyAttendance } from '../pages/site-manager/DailyAttendance';
import { MonthlyAttendance } from '../pages/site-manager/MonthlyAttendance';
import { IssueReporting } from '../pages/site-manager/IssueReporting';
import { AssignedTasks } from '../pages/site-manager/AssignedTasks';
import { TaskProgress } from '../pages/site-manager/TaskProgress';
import { EvidenceSubmission } from '../pages/site-manager/EvidenceSubmission';
import { SiteTransport } from '../pages/site-manager/SiteTransport';
import { ShiftDeployment } from '../pages/site-manager/ShiftDeployment';
import { SiteAttendanceReport } from '../pages/site-manager/SiteAttendanceReport';
import { SiteActivityReport } from '../pages/site-manager/SiteActivityReport';
import { SiteNotifications } from '../pages/site-manager/SiteNotifications';

export const siteManagerRoutes: RouteObject = {
  path: '/site-manager',
  element: <SiteManagerLayout />,
  children: [
    { index: true, element: <SiteManagerDashboard /> },
    { path: 'qr-scanner', element: <QRScanner /> },
    { path: 'scan-confirmation', element: <ScanConfirmation /> },
    { path: 'scan-result', element: <ScanResult /> },
    { path: 'scan-history', element: <ScanHistory /> },
    { path: 'workers', element: <AssignedWorkers /> },
    { path: 'workers/:workerId', element: <WorkerDetails /> },
    { path: 'workers/:workerId/attendance', element: <WorkerAttendanceLog /> },
    { path: 'daily-attendance', element: <DailyAttendance /> },
    { path: 'monthly-attendance', element: <MonthlyAttendance /> },
    { path: 'issues', element: <IssueReporting /> },
    { path: 'tasks', element: <AssignedTasks /> },
    { path: 'tasks/:taskId', element: <TaskProgress /> },
    { path: 'tasks/:taskId/evidence', element: <EvidenceSubmission /> },
    { path: 'transport', element: <SiteTransport /> },
    { path: 'shifts', element: <ShiftDeployment /> },
    { path: 'reports/attendance', element: <SiteAttendanceReport /> },
    { path: 'reports/activity', element: <SiteActivityReport /> },
    { path: 'notifications', element: <SiteNotifications /> },
  ],
};
