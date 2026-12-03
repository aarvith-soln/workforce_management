import React from 'react';
import { Navigate, useRoutes } from 'react-router-dom';
import { PublicLayout } from '../layouts/PublicLayout';
import { LoginPage } from '../pages/LoginPage';
import { ProtectedRoute } from './ProtectedRoute';
import { siteManagerRoutes } from './siteManagerRoutes';
import { supervisorRoutes } from './supervisorRoutes';
import { UserRole } from '../types/auth';

export const AppRoutes: React.FC = () => {
  return useRoutes([
    {
      element: <PublicLayout />,
      children: [{ path: '/login', element: <LoginPage /> }],
    },
    {
      element: <ProtectedRoute allowedRoles={[UserRole.SITE_MANAGER]} />,
      children: [siteManagerRoutes],
    },
    {
      element: <ProtectedRoute allowedRoles={[UserRole.SUPERVISOR]} />,
      children: [supervisorRoutes],
    },
    { path: '*', element: <Navigate to="/login" replace /> },
  ]);
};
