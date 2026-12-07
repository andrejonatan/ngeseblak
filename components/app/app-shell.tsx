'use client';

import { useMemo } from 'react';
import { usePathname } from 'next/navigation';
import { Navbar } from '@/components/Navbar';
import { SiteFooter } from '@/components/app/site-footer';
import { Toaster } from '@/components/ui/sonner';
import { UserInfoProvider } from '@/lib/hooks/use-user-info';

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const isAdminRoute = useMemo(() => pathname?.startsWith('/admin'), [pathname]);
  const isAuthRoute = useMemo(() => pathname === '/login', [pathname]);

  return (
    <UserInfoProvider>
      <div className="flex min-h-dvh flex-col bg-[#FAF6F0] text-stone-900 dark:bg-[#0D0A09] dark:text-zinc-100">
        {!isAdminRoute && <Navbar />}
        <main className="flex-1">{children}</main>
        {!isAdminRoute && !isAuthRoute && <SiteFooter />}
        <Toaster richColors position="top-center" />
      </div>
    </UserInfoProvider>
  );
}
