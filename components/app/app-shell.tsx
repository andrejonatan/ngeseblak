'use client';

import { useMemo } from 'react';
import { usePathname } from 'next/navigation';
import { FloatingNavbar } from '@/components/app/floating-navbar';
import { SiteFooter } from '@/components/app/site-footer';
import { WhatsAppFloat } from '@/components/app/whatsapp-float';
import { UserInfoProvider } from '@/lib/hooks/use-user-info';
import { UserInfoPopup } from '@/components/app/user-info-popup';

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const isAdminRoute = useMemo(() => pathname?.startsWith('/admin'), [pathname]);
  const isFullscreenRoute = useMemo(
    () => pathname?.startsWith('/admin/kitchen'),
    [pathname]
  );

  return (
    <UserInfoProvider>
    <div className="min-h-dvh bg-luxury-dark text-luxury-light">
      {!isAdminRoute && <UserInfoPopup />}
      {!isAdminRoute && <FloatingNavbar />}
      <main className={isFullscreenRoute ? 'min-h-dvh' : 'min-h-dvh pt-20'}>
        {children}
      </main>
      {!isAdminRoute && (
        <>
          <SiteFooter />
          <WhatsAppFloat />
        </>
      )}
    </div>
    </UserInfoProvider>
  );
}

