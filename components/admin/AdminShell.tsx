'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useTheme } from 'next-themes';
import {
  ClipboardList,
  LogOut,
  Menu,
  Moon,
  Package,
  Store,
  Sun,
  Users,
  UtensilsCrossed,
  Wallet,
} from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase/client';
import {
  getStaffRoleLabel,
  isOwnerOnlyPath,
  type StaffRole,
} from '@/lib/auth/roles';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';

const adminNavItems = [
  {
    href: '/admin',
    label: 'Antrean Dapur',
    icon: ClipboardList,
    ownerOnly: false,
  },
  {
    href: '/admin/menu',
    label: 'Menu & Harga',
    icon: UtensilsCrossed,
    ownerOnly: true,
  },
  {
    href: '/admin/stok',
    label: 'Stok Bahan',
    icon: Package,
    ownerOnly: true,
  },
  {
    href: '/admin/keuangan',
    label: 'Keuangan',
    icon: Wallet,
    ownerOnly: true,
  },
  {
    href: '/admin/karyawan',
    label: 'Akun Karyawan',
    icon: Users,
    ownerOnly: true,
  },
];

export function AdminShell({
  adminName,
  userRole,
  children,
}: {
  adminName: string;
  userRole: StaffRole;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const isOwner = userRole === 'pemilik';
  const roleLabel = getStaffRoleLabel(userRole);
  const isBlockedRoute = !isOwner && isOwnerOnlyPath(pathname);

  const visibleNavItems = useMemo(
    () => adminNavItems.filter((item) => !item.ownerOnly || isOwner),
    [isOwner]
  );

  useEffect(() => {
    setMounted(true);
  }, []);

  // Tampilkan toast saat middleware mengalihkan karyawan dari halaman khusus Pemilik
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (params.get('denied') === 'owner_only') {
      toast.error('Akses ditolak: halaman ini khusus Pemilik Warung');
      router.replace('/admin');
    }
  }, [pathname, router]);

  // Proteksi sisi klien saat karyawan navigasi ke halaman khusus Pemilik
  useEffect(() => {
    if (isBlockedRoute) {
      toast.error('Akses ditolak: halaman ini khusus Pemilik Warung');
      router.replace('/admin');
    }
  }, [isBlockedRoute, router]);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await supabase.auth.signOut();
      toast.success('Berhasil keluar dari Dashboard.');
      router.push('/login');
      router.refresh();
    } catch (err: unknown) {
      toast.error(
        err instanceof Error ? err.message : 'Gagal logout dari sistem.'
      );
    } finally {
      setLoggingOut(false);
      setSheetOpen(false);
    }
  }

  function isActive(href: string) {
    if (href === '/admin') return pathname === '/admin';
    return pathname === href || pathname?.startsWith(href + '/');
  }

  function toggleTheme() {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  }

  const isDark = mounted && theme === 'dark';

  const SidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white dark:bg-zinc-950">
      <div>
        <Link
          href="/admin"
          onClick={() => setSheetOpen(false)}
          className="flex items-center gap-3 border-b border-stone-200 px-4 py-5 dark:border-white/10"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo.png"
            alt="Logo Nge-Seblak"
            className="h-10 w-10 rounded-full border border-stone-200 bg-white p-0.5 object-contain shadow-sm dark:border-white/10"
          />
          <div className="leading-tight">
            <div className="font-playfair text-base font-bold text-stone-900 dark:text-white">
              Nge-
              <span className="text-seblak-orange dark:text-seblak-amber">
                Seblak
              </span>
            </div>
            <div className="text-[11px] text-stone-500 dark:text-zinc-400">
              {isOwner ? 'Panel Pemilik Warung' : 'Panel Karyawan Dapur'}
            </div>
          </div>
        </Link>

        <nav className="space-y-1.5 p-3">
          {visibleNavItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSheetOpen(false)}
                className={cn(
                  'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition',
                  active
                    ? 'border border-orange-200 bg-orange-50 text-seblak-orange dark:border-seblak-orange/40 dark:bg-orange-500/20 dark:text-seblak-amber'
                    : 'text-stone-600 hover:bg-stone-100 hover:text-seblak-orange dark:text-zinc-300 dark:hover:bg-white/10 dark:hover:text-seblak-amber'
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2 border-t border-stone-200 p-3 dark:border-white/10">
        <div className="rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 dark:border-white/10 dark:bg-zinc-900">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] text-stone-500 dark:text-zinc-400">
              Login sebagai
            </span>
            <Badge
              variant="outline"
              className={
                isOwner
                  ? 'border-orange-300 bg-orange-50 px-1.5 py-0 text-[10px] font-semibold text-seblak-orange dark:border-seblak-orange/40 dark:bg-seblak-orange/15 dark:text-seblak-amber'
                  : 'border-sky-300 bg-sky-50 px-1.5 py-0 text-[10px] font-semibold text-sky-700 dark:border-sky-500/40 dark:bg-sky-500/15 dark:text-sky-300'
              }
            >
              {roleLabel}
            </Badge>
          </div>
          <div className="mt-1 truncate text-xs font-semibold text-stone-900 dark:text-white">
            {adminName}
          </div>
        </div>

        <button
          type="button"
          onClick={toggleTheme}
          className="flex w-full items-center justify-between rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs font-medium text-stone-700 transition hover:border-seblak-orange hover:text-seblak-orange dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:text-seblak-amber"
        >
          <span>Tema Tampilan</span>
          <span className="inline-flex items-center gap-1 font-semibold">
            {isDark ? (
              <>
                <Sun className="h-3.5 w-3.5 text-seblak-amber" />
                Dark
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5 text-stone-700" />
                Light
              </>
            )}
          </span>
        </button>

        <Link
          href="/menu"
          onClick={() => setSheetOpen(false)}
          className="flex items-center gap-2 rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs font-medium text-stone-700 transition hover:border-seblak-orange hover:text-seblak-orange dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:text-seblak-amber"
        >
          <Store className="h-4 w-4" />
          Bantu Pesan (Menu Walk-In)
        </Link>

        <Button
          type="button"
          variant="outline"
          disabled={loggingOut}
          onClick={handleLogout}
          className="w-full justify-start border-red-200 bg-red-50 text-red-600 hover:border-red-300 hover:bg-red-100 hover:text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-400 dark:hover:border-red-500/60 dark:hover:bg-red-500/20 dark:hover:text-red-300"
        >
          <LogOut className="mr-2 h-4 w-4" />
          {loggingOut ? 'Keluar...' : 'Logout'}
        </Button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-dvh bg-[#FAF6F0] text-stone-900 dark:bg-[#0D0A09] dark:text-zinc-100">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-stone-200 bg-white dark:border-white/10 dark:bg-zinc-950 lg:block">
        <div className="sticky top-0 h-dvh overflow-y-auto">
          {SidebarContent}
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile Header */}
        <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-stone-200 bg-white/95 px-4 backdrop-blur dark:border-white/10 dark:bg-zinc-950/95 lg:hidden">
          <Link href="/admin" className="flex items-center gap-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo.png"
              alt="Logo Nge-Seblak"
              className="h-9 w-9 rounded-full border border-stone-200 bg-white p-0.5 object-contain dark:border-white/10"
            />
            <span className="font-playfair text-base font-bold text-stone-900 dark:text-white">
              Nge-
              <span className="text-seblak-orange dark:text-seblak-amber">
                Seblak
              </span>{' '}
              {roleLabel}
            </span>
          </Link>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={toggleTheme}
              className="h-10 w-10 border-stone-200 bg-white text-stone-700 hover:border-seblak-orange dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-100"
              aria-label={isDark ? 'Aktifkan Light Mode' : 'Aktifkan Dark Mode'}
            >
              {isDark ? (
                <Sun className="h-4 w-4 text-seblak-amber" />
              ) : (
                <Moon className="h-4 w-4 text-stone-700" />
              )}
            </Button>

            <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
              <SheetTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="h-10 w-10 border-stone-200 bg-white text-stone-800 hover:border-seblak-orange dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-100"
                  aria-label="Buka menu dashboard"
                >
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent
                side="left"
                className="w-72 border-stone-200 bg-white p-0 text-stone-900 dark:border-white/10 dark:bg-zinc-950 dark:text-zinc-100"
              >
                <SheetHeader className="sr-only">
                  <SheetTitle>Navigasi Dashboard</SheetTitle>
                </SheetHeader>
                {SidebarContent}
              </SheetContent>
            </Sheet>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {isBlockedRoute ? null : children}
        </main>
      </div>
    </div>
  );
}
