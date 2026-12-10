'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useTheme } from 'next-themes';
import {
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Moon,
  ShoppingCart,
  Sun,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { cn } from '@/lib/utils';
import { useCartStore } from '@/lib/cart/store';
import { supabase } from '@/lib/supabase/client';
import { getStaffRoleLabel, normalizeStaffRole } from '@/lib/auth/roles';
import { CartDrawer } from '@/components/app/cart-drawer';

const navItems = [
  { href: '/', label: 'Beranda' },
  { href: '/menu', label: 'Menu' },
  { href: '/orders', label: 'Pesanan Saya' },
  { href: '/#tentang-kami', label: 'Tentang Kami' },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const cartCount = useCartStore((s) => s.totalItems());

  const [mounted, setMounted] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [authLoaded, setAuthLoaded] = useState(false);
  const [userRole, setUserRole] = useState<string | null>(null);

  const loadUser = useCallback(async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', user.id)
          .single();

        setUserRole(profile?.role ?? null);
      } else {
        setUserRole(null);
      }
    } finally {
      setAuthLoaded(true);
    }
  }, []);

  useEffect(() => {
    setMounted(true);
    loadUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        loadUser();
      } else {
        setUserRole(null);
        setAuthLoaded(true);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [loadUser]);

  async function handleLogout() {
    await supabase.auth.signOut();
    setUserRole(null);
    setSheetOpen(false);
    router.push('/');
    router.refresh();
  }

  function toggleTheme() {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  }

  const isDark = mounted && theme === 'dark';
  const staffRole = authLoaded ? normalizeStaffRole(userRole) : null;
  const isStaff = staffRole !== null;
  const roleLabel = getStaffRoleLabel(staffRole);

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b border-stone-800 bg-stone-900/95 text-white backdrop-blur-md transition-colors dark:border-white/10 dark:bg-zinc-950/90">
        <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between gap-3 px-4">
          {/* Brand Logo */}
          <Link href="/" className="flex shrink-0 items-center gap-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo.png"
              alt="Logo Nge-Seblak"
              className="h-8 w-8 rounded-full border border-stone-700 bg-white p-0.5 object-contain shadow-sm dark:border-white/10"
            />
            <div className="flex flex-col leading-none">
              <span className="font-playfair text-lg font-bold tracking-wide text-white">
                Nge-<span className="text-seblak-amber">Seblak</span>
              </span>
              <span className="hidden text-[10px] text-stone-400 sm:block">
                Warung Ibu Mimin Aminah
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-1 md:flex">
            {navItems.map((item) => {
              const active =
                item.href === '/'
                  ? pathname === '/'
                  : item.href.startsWith('/#')
                  ? false
                  : pathname === item.href ||
                    pathname?.startsWith(item.href + '/');
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium transition-colors',
                    active
                      ? 'bg-orange-600 text-white'
                      : 'text-stone-300 hover:bg-white/10 hover:text-white'
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-1.5">
            {/* Theme Toggle Button */}
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={toggleTheme}
              className="h-9 w-9 border-white/15 bg-white/10 text-white hover:border-white/25 hover:bg-white/20 hover:text-white"
              aria-label={isDark ? 'Aktifkan Light Mode' : 'Aktifkan Dark Mode'}
              title={isDark ? 'Ganti ke Light Mode' : 'Ganti ke Dark Mode'}
            >
              {isDark ? (
                <Sun className="h-4 w-4 text-amber-400" />
              ) : (
                <Moon className="h-4 w-4 text-stone-200" />
              )}
            </Button>

            {/* Cart Button (no auth guard) */}
            <Button
              type="button"
              variant="outline"
              onClick={() => setCartOpen(true)}
              className="relative h-9 whitespace-nowrap border-white/15 bg-white/10 px-3 text-white hover:border-white/25 hover:bg-white/20 hover:text-white"
              aria-label="Buka keranjang"
            >
              <ShoppingCart className="h-4 w-4 text-amber-400" />
              <span className="ml-2 hidden text-sm sm:inline">Keranjang</span>
              {mounted && cartCount > 0 && (
                <span className="ml-2 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-gradient-to-r from-seblak-red to-seblak-orange px-1.5 text-xs font-bold text-white">
                  {cartCount}
                </span>
              )}
            </Button>

            {/* Staff Actions or Subtle Login Staf Link */}
            {isStaff ? (
              <div className="hidden items-center gap-1.5 md:flex">
                <Badge
                  variant="outline"
                  className={
                    staffRole === 'pemilik'
                      ? 'h-7 whitespace-nowrap border-amber-400/40 bg-amber-500/20 px-2.5 text-[11px] font-semibold text-amber-300'
                      : 'h-7 whitespace-nowrap border-sky-400/40 bg-sky-500/20 px-2.5 text-[11px] font-semibold text-sky-300'
                  }
                >
                  {roleLabel}
                </Badge>
                <Link href="/admin">
                  <Button
                    size="sm"
                    className="h-9 whitespace-nowrap bg-gradient-to-r from-seblak-red to-seblak-orange px-3 text-xs font-semibold text-white hover:opacity-90"
                  >
                    <LayoutDashboard className="mr-1.5 h-3.5 w-3.5" />
                    Dashboard
                  </Button>
                </Link>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleLogout}
                  className="h-9 whitespace-nowrap border-red-500/40 bg-red-500/15 px-3 text-xs text-red-200 hover:border-red-400 hover:bg-red-500/25 hover:text-white"
                >
                  <LogOut className="mr-1.5 h-3.5 w-3.5" />
                  Logout
                </Button>
              </div>
            ) : (
              <Link href="/login" className="hidden md:inline-flex">
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-9 whitespace-nowrap px-2.5 text-xs font-medium text-stone-300 hover:bg-white/10 hover:text-white"
                >
                  <LogIn className="mr-1.5 h-3.5 w-3.5" />
                  Login Staf
                </Button>
              </Link>
            )}

            {/* Mobile Drawer Trigger */}
            <div className="md:hidden">
              <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
                <SheetTrigger asChild>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    className="h-9 w-9 border-white/15 bg-white/10 text-white hover:border-white/25 hover:bg-white/20 hover:text-white"
                    aria-label="Buka navigasi"
                  >
                    <Menu className="h-5 w-5" />
                  </Button>
                </SheetTrigger>
                <SheetContent
                  side="right"
                  className="border-stone-800 bg-stone-900 text-white dark:border-white/10 dark:bg-zinc-950"
                >
                  <SheetHeader>
                    <SheetTitle className="flex items-center gap-2.5 font-playfair text-white">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/logo.png"
                        alt="Logo Nge-Seblak"
                        className="h-8 w-8 rounded-full border border-stone-700 bg-white p-0.5 object-contain"
                      />
                      Nge-Seblak
                    </SheetTitle>
                  </SheetHeader>

                  <div className="mt-6 flex flex-col gap-2">
                    {navItems.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setSheetOpen(false)}
                        className={cn(
                          'rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium text-stone-200 hover:border-orange-500/60 hover:text-white',
                          pathname === item.href &&
                            'border-orange-500 bg-orange-600 text-white'
                        )}
                      >
                        {item.label}
                      </Link>
                    ))}

                    <button
                      type="button"
                      onClick={toggleTheme}
                      className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium text-stone-200 hover:border-orange-500/60"
                    >
                      <span>Tampilan Tema</span>
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-400">
                        {isDark ? (
                          <>
                            <Sun className="h-4 w-4" />
                            Dark Mode
                          </>
                        ) : (
                          <>
                            <Moon className="h-4 w-4" />
                            Light Mode
                          </>
                        )}
                      </span>
                    </button>

                    <div className="my-2 h-px bg-white/10" />

                    {isStaff ? (
                      <>
                        <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs text-stone-300">
                          <span>Role Aktif</span>
                          <Badge
                            variant="outline"
                            className={
                              staffRole === 'pemilik'
                                ? 'border-amber-400/40 bg-amber-500/20 text-amber-300'
                                : 'border-sky-400/40 bg-sky-500/20 text-sky-300'
                            }
                          >
                            {roleLabel}
                          </Badge>
                        </div>
                        <Link
                          href="/admin"
                          onClick={() => setSheetOpen(false)}
                          className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-seblak-red to-seblak-orange px-4 py-3 text-sm font-semibold text-white"
                        >
                          <LayoutDashboard className="h-4 w-4" />
                          Dashboard {roleLabel}
                        </Link>
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="flex w-full items-center gap-2 rounded-xl border border-red-500/40 bg-red-500/15 px-4 py-3 text-left text-sm font-medium text-red-200 hover:border-red-400 hover:bg-red-500/25"
                        >
                          <LogOut className="h-4 w-4" />
                          <span>Logout</span>
                        </button>
                      </>
                    ) : (
                      <Link
                        href="/login"
                        onClick={() => setSheetOpen(false)}
                        className="flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-xs font-medium text-stone-200 hover:bg-white/20"
                      >
                        <LogIn className="h-4 w-4" />
                        Login Staf
                      </Link>
                    )}
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>
      </header>

      <CartDrawer open={cartOpen} onOpenChange={setCartOpen} />
    </>
  );
}
