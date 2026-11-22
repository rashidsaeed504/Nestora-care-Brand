import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAdminAuth } from '@/admin/lib/useAdminAuth';

export const AdminGuard: React.FC = () => {
  const { isAdmin, isLoading } = useAdminAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cream">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-none bg-forest/20 p-2">
            <div className="h-full w-full rounded-full bg-forest" />
          </div>
          <span className="font-heading text-sm font-semibold text-cocoa">
            Verifying Admin Authorization...
          </span>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    // Redirect unauthenticated or non-admin visitors to login
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  return <Outlet />;
};
