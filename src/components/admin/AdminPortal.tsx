import React from 'react';
import { useAdmin } from '../../context/AdminContext';
import { AdminAuthPages } from './AdminAuthPages';
import { AdminLayout } from './AdminLayout';

export const AdminPortal: React.FC = () => {
  const { isAdminAuthenticated, adminRoute } = useAdmin();

  if (!isAdminAuthenticated || adminRoute !== '/admin/dashboard') {
    return <AdminAuthPages />;
  }

  return <AdminLayout />;
};
