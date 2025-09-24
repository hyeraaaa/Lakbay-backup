'use client';

import React from 'react';
import OwnerRoute from '@/components/protected-routes/OwnerRoute';
import { LayoutWrapper } from '@/components/sidebar/layoutWrapper';

interface OwnerLayoutProps {
  children: React.ReactNode;
}

/**
 * Owner Layout Component
 * Wraps all owner routes with OwnerRoute protection
 * This ensures all pages under /owner are protected with owner privileges
 */
export default function OwnerLayout({ children }: OwnerLayoutProps) {
  return (
    <OwnerRoute>
      <LayoutWrapper>
        {children}
      </LayoutWrapper>
    </OwnerRoute>
  );
}
