'use client';

import { ReactNode } from 'react';
import { JWTProvider, useJWT } from '@/contexts/JWTContext';
import Navbar from '@/components/navbar/navbar';
import { VerificationBanner } from '@/components/auth/VerificationBanner';
import { usePathname } from 'next/navigation';

interface ClientLayoutProps {
  children: ReactNode;
}

export const ClientLayout: React.FC<ClientLayoutProps> = ({ children }) => {
  const pathname = usePathname();

  return (
    <JWTProvider>
      <VerificationBanner />
      {/* <VerificationBannerVisibility /> */}
      {children}
    </JWTProvider>
  );
}; 

const VerificationBannerVisibility: React.FC = () => {
  const pathname = usePathname();

  // If pathname is not available yet, avoid rendering banner
  if (!pathname) return null;

  // Hide verification banner on auth routes and verification pages
  const hideBanner = pathname.startsWith('/login')
    || pathname.startsWith('/register')
    || pathname.startsWith('/forgot-password')
    || pathname.startsWith('/reset-password')
    || pathname.startsWith('/verify-email')
    || pathname.startsWith('/email-verification')
    || pathname.startsWith('/account-verification')
    || pathname.startsWith('/(auth)');

  if (hideBanner) return null;

  return <VerificationBanner />;
};