'use client';

import React from 'react';
import UserRoute from '@/components/protected-routes/UserRoute';
import Navbar from '@/components/navbar/navbar';

interface UserLayoutProps {
  children: React.ReactNode;
}

/**
 * User Layout Component
 * Wraps all user routes with UserRoute protection
 * This ensures all pages under /user are protected with user authentication
 */
export default function UserLayout({ children }: UserLayoutProps) {
  return (
    <UserRoute>
      <Navbar />
      {children}
    </UserRoute>
  );
}
