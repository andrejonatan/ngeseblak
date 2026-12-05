'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  ClipboardList,
  LogOut,
  Menu,
  Package,
  Store,
  UtensilsCrossed,
  Wallet,
} from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase/client';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';

const adminNavItems = [
  { href: '/admin', label: 'Antrean & Pesanan', icon: ClipboardList },
  { href: '/admin/stok', label: 'Stok Bahan', icon: Package },
  { href: '/admin/keuangan', label: 'Keuangan', icon: Wallet },
  { href: '/admin/menu', label: 'Kelola Menu', icon: UtensilsCrossed },
];

export function AdminShell({
  adminName,
  children,
}: {
  adminName: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await supabase.auth.signOut();
      toast.success('Berhasil keluar dari Dashboard Admin.');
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

  const SidebarContent = (
    <div className="flex h-full flex-col justify-between">
      <div>
        <Link
          href="/admin"
          onClick={() => setSheetOpen(false)}
          className="flex items-center gap-3 border-b border-seblak-border px-4 py-5"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo.png"
            alt="Logo Nge-Seblak"
            className="h-10 w-10 rounded-full bg-white p-0.5 object-contain shadow-sm"
          />
          <div className="leading-tight">
            <div className="font-playfair text-base font-bold text-seblak-light">
              Nge-<span className="text-seblak-amber">Seblak</span>
            </div>
            <div className="text-[11px] text-seblak-light/60">
              Panel Admin Warung
            </div>
          </div>
        </Link>

        <nav className="space-y-1.5 p-3">
          {adminNavItems.map((item) => {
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
                    ? 'bg-gradient-to-r from-seblak-red/20 to-seblak-orange/20 text-seblak-amber border border-seblak-orange/40'
                    : 'text-seblak-light/80 hover:bg-seblak-card hover:text-seblak-amber'
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2 border-t border-seblak-border p-3">
        <div className="rounded-xl border border-seblak-border bg-seblak-card/60 px-3 py-2.5">
          <div className="text-[11px] text-seblak-light/55">Login sebagai</div>
          <div className="truncate text-xs font-semibold text-seblak-light">
            {adminName}
          </div>
        </div>

        <Link
          href="/menu"
          onClick={() => setSheetOpen(false)}
          className="flex items-center gap-2 rounded-xl border border-seblak-border bg-seblak-card/50 px-3 py-2 text-xs font-medium text-seblak-light/80 transition hover:border-seblak-orange hover:text-seblak-amber"
        >
          <Store className="h-4 w-4" />
          Lihat Halaman Pelanggan
        </Link>

        <Button
          type="button"
          variant="outline"
          disabled={loggingOut}
          onClick={handleLogout}
          className="w-full justify-start border-red-500/30 bg-red-500/10 text-red-400 hover:border-red-500/60 hover:bg-red-500/20 hover:text-red-300"
        >
          <LogOut className="mr-2 h-4 w-4" />
          {loggingOut ? 'Keluar...' : 'Logout'}
        </Button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-dvh bg-seblak-dark text-seblak-light">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-seblak-border bg-seblak-dark lg:block">
        <div className="sticky top-0 h-dvh overflow-y-auto">
          {SidebarContent}
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile Header */}
        <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-seblak-border bg-seblak-dark/95 px-4 backdrop-blur lg:hidden">
          <Link href="/admin" className="flex items-center gap-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo.png"
              alt="Logo Nge-Seblak"
              className="h-9 w-9 rounded-full bg-white p-0.5 object-contain"
            />
            <span className="font-playfair text-base font-bold text-seblak-light">
              Nge-<span className="text-seblak-amber">Seblak</span> Admin
            </span>
          </Link>

          <div className="flex items-center gap-2">
            <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
              <SheetTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="h-10 w-10 border-seblak-border bg-seblak-card/80 text-seblak-light hover:border-seblak-orange"
                  aria-label="Buka menu admin"
                >
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent
                side="left"
                className="w-72 border-seblak-border bg-seblak-dark p-0 text-seblak-light"
              >
                <SheetHeader className="sr-only">
                  <SheetTitle>Navigasi Admin</SheetTitle>
                </SheetHeader>
                {SidebarContent}
              </SheetContent>
            </Sheet>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
