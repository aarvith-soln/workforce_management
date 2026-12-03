import React from 'react';
import { Outlet } from 'react-router-dom';

export const PublicLayout: React.FC = () => {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-navy-950 p-4">
      <Outlet />
    </div>
  );
};
