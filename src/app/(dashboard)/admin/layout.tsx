'use client';

import React from 'react';
import AdminRoute from '@/components/protected-routes/AdminRoute';
import { LayoutWrapper } from '@/components/sidebar/layoutWrapper';

interface AdminLayoutProps {
  children: React.ReactNode;
}

/**
 * Admin Layout Component
 * Wraps all admin routes with AdminRoute protection
 * This ensures all pages under /admin are protected with admin privileges
 */
export default function AdminLayout({ children }: AdminLayoutProps) {
  return (
    <AdminRoute>
      <LayoutWrapper>
      {children}
      </LayoutWrapper>
    </AdminRoute>
  );
}
