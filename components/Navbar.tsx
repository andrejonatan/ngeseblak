'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { toast } from 'sonner';
import {
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  ShoppingCart,
  User,
  UserPlus,
} from 'lucide-react';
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
  const cartCount = useCartStore((s) => s.totalItems());

  const [mounted, setMounted] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [authLoaded, setAuthLoaded] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [displayName, setDisplayName] = useState<string | null>(null);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [userRole, setUserRole] = useState<string | null>(null);

  const loadUser = useCallback(async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        setUserEmail(user.email ?? null);
        const metaName =
          (user.user_metadata?.full_name as string | undefined) || null;
        setDisplayName(metaName || user.email || 'Pelanggan');

        const { data: profile } = await supabase
          .from('profiles')
          .select('full_name, role, avatar_url')
          .eq('id', user.id)
          .single();

        if (profile) {
          if (profile.full_name) setDisplayName(profile.full_name);
          setUserRole(profile.role ?? 'customer');
          setAvatarUrl(profile.avatar_url ?? null);
        } else {
          setUserRole('customer');
          setAvatarUrl(null);
        }
      } else {
        setUserEmail(null);
        setDisplayName(null);
        setAvatarUrl(null);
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
        setUserEmail(null);
        setDisplayName(null);
        setAvatarUrl(null);
        setUserRole(null);
        setAuthLoaded(true);
      }
    });

    const handleProfileUpdated = () => {
      loadUser();
    };
    window.addEventListener('profile-updated', handleProfileUpdated);

    return () => {
      subscription.unsubscribe();
      window.removeEventListener('profile-updated', handleProfileUpdated);
    };
  }, [loadUser]);

  async function handleCartClick() {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      toast.error('Silakan login terlebih dahulu untuk memesan seblak.');
      router.push('/login?redirect=/menu');
      return;
    }
    setCartOpen(true);
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    setUserEmail(null);
    setDisplayName(null);
    setAvatarUrl(null);
    setUserRole(null);
    setSheetOpen(false);
    router.push('/login');
    router.refresh();
  }

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b border-white/10 bg-black/70 backdrop-blur-md">
        <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between gap-3 px-4">
          {/* Brand Logo */}
          <Link href="/" className="flex shrink-0 items-center gap-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo.png"
              alt="Logo Nge-Seblak"
              className="h-8 w-8 rounded-full bg-white p-0.5 object-contain shadow-md shadow-seblak-orange/20"
            />
            <div className="flex flex-col leading-none">
              <span className="font-playfair text-lg font-bold tracking-wide text-seblak-light">
                Nge-<span className="text-seblak-amber">Seblak</span>
              </span>
              <span className="hidden text-[10px] text-seblak-light/60 sm:block">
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
                      ? 'bg-seblak-orange/15 text-seblak-amber'
                      : 'text-seblak-light/80 hover:bg-white/5 hover:text-seblak-amber'
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-1.5">
            {authLoaded && userRole === 'admin' && (
              <Link href="/admin" className="hidden md:inline-flex">
                <Button
                  size="sm"
                  className="h-9 whitespace-nowrap bg-gradient-to-r from-seblak-red to-seblak-orange px-3 text-xs font-semibold text-white hover:opacity-90"
                >
                  <LayoutDashboard className="mr-1.5 h-3.5 w-3.5" />
                  Dashboard Admin
                </Button>
              </Link>
            )}

            <Button
              type="button"
              variant="outline"
              onClick={handleCartClick}
              className="relative h-9 whitespace-nowrap border-seblak-border bg-seblak-card/80 px-3 text-seblak-light hover:border-seblak-orange hover:bg-seblak-card"
              aria-label="Buka keranjang"
            >
              <ShoppingCart className="h-4 w-4 text-seblak-amber" />
              <span className="ml-2 hidden text-sm sm:inline">Keranjang</span>
              {mounted && cartCount > 0 && (
                <span className="ml-2 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-gradient-to-r from-seblak-red to-seblak-orange px-1.5 text-xs font-bold text-white">
                  {cartCount}
                </span>
              )}
            </Button>

            {authLoaded && userEmail ? (
              <div className="hidden items-center gap-1.5 md:flex">
                <Link
                  href="/profil"
                  className={cn(
                    'flex h-9 items-center gap-2 whitespace-nowrap rounded-xl border px-2.5 text-xs transition',
                    pathname === '/profil'
                      ? 'border-seblak-orange bg-seblak-orange/15 text-seblak-amber'
                      : 'border-seblak-border bg-seblak-card/70 text-seblak-light/90 hover:border-seblak-orange hover:text-seblak-amber'
                  )}
                  title="Lihat & edit profil"
                >
                  {avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={avatarUrl}
                      alt={displayName || 'Avatar'}
                      className="h-6 w-6 rounded-full border border-seblak-orange/50 object-cover"
                    />
                  ) : (
                    <User className="h-4 w-4 text-seblak-amber" />
                  )}
                  <span className="max-w-[110px] truncate font-medium">
                    {displayName}
                  </span>
                </Link>

                <Button
                  type="button"
                  variant="outline"
                  onClick={handleLogout}
                  className="h-9 whitespace-nowrap border-seblak-border bg-seblak-card/80 px-3 text-xs text-red-400 hover:border-red-500/60 hover:bg-red-500/10 hover:text-red-300"
                >
                  <LogOut className="mr-1.5 h-3.5 w-3.5" />
                  Logout
                </Button>
              </div>
            ) : (
              <div className="hidden items-center gap-1.5 md:flex">
                <Link href="/login">
                  <Button
                    variant="outline"
                    className="h-9 whitespace-nowrap border-seblak-border bg-seblak-card/80 px-3 text-sm text-seblak-light hover:border-seblak-orange hover:text-seblak-amber"
                  >
                    <LogIn className="mr-1.5 h-4 w-4" />
                    Login
                  </Button>
                </Link>
                <Link href="/register">
                  <Button className="h-9 whitespace-nowrap bg-gradient-to-r from-seblak-red to-seblak-orange px-3 text-sm font-semibold text-white hover:opacity-90">
                    <UserPlus className="mr-1.5 h-4 w-4" />
                    Daftar
                  </Button>
                </Link>
              </div>
            )}

            {/* Mobile Drawer Trigger */}
            <div className="md:hidden">
              <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
                <SheetTrigger asChild>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    className="h-10 w-10 border-seblak-border bg-seblak-card/80 text-seblak-light hover:border-seblak-orange"
                    aria-label="Buka navigasi"
                  >
                    <Menu className="h-5 w-5" />
                  </Button>
                </SheetTrigger>
                <SheetContent
                  side="right"
                  className="border-seblak-border bg-seblak-dark text-seblak-light"
                >
                  <SheetHeader>
                    <SheetTitle className="flex items-center gap-2.5 font-playfair text-seblak-light">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/logo.png"
                        alt="Logo Nge-Seblak"
                        className="h-8 w-8 rounded-full bg-white p-0.5 object-contain"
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
                          'rounded-xl border border-seblak-border bg-seblak-card/60 px-4 py-3 text-sm font-medium hover:border-seblak-orange',
                          pathname === item.href &&
                            'border-seblak-orange text-seblak-amber'
                        )}
                      >
                        {item.label}
                      </Link>
                    ))}

                    {authLoaded && userRole === 'admin' && (
                      <Link
                        href="/admin"
                        onClick={() => setSheetOpen(false)}
                        className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-seblak-red to-seblak-orange px-4 py-3 text-sm font-semibold text-white"
                      >
                        <LayoutDashboard className="h-4 w-4" />
                        Dashboard Admin
                      </Link>
                    )}

                    <div className="my-2 h-px bg-seblak-border" />

                    {authLoaded && userEmail ? (
                      <>
                        <Link
                          href="/profil"
                          onClick={() => setSheetOpen(false)}
                          className={cn(
                            'flex items-center gap-2.5 rounded-xl border border-seblak-border bg-seblak-card/60 px-4 py-3 text-sm hover:border-seblak-orange',
                            pathname === '/profil' &&
                              'border-seblak-orange text-seblak-amber'
                          )}
                        >
                          {avatarUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={avatarUrl}
                              alt={displayName || 'Avatar'}
                              className="h-6 w-6 rounded-full border border-seblak-orange/50 object-cover"
                            />
                          ) : (
                            <User className="h-4 w-4 text-seblak-amber" />
                          )}
                          <span className="truncate font-medium">
                            {displayName} · Profil
                          </span>
                        </Link>
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="flex w-full items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-left text-sm font-medium text-red-400 hover:border-red-500/60"
                        >
                          <LogOut className="h-4 w-4" />
                          <span>Logout</span>
                        </button>
                      </>
                    ) : (
                      <div className="grid gap-2">
                        <Link
                          href="/login"
                          onClick={() => setSheetOpen(false)}
                          className="flex items-center justify-center gap-2 rounded-xl border border-seblak-border bg-seblak-card/70 px-4 py-3 text-sm font-medium text-seblak-light hover:border-seblak-orange"
                        >
                          <LogIn className="h-4 w-4" />
                          Login
                        </Link>
                        <Link
                          href="/register"
                          onClick={() => setSheetOpen(false)}
                          className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-seblak-red to-seblak-orange px-4 py-3 text-sm font-semibold text-white"
                        >
                          <UserPlus className="h-4 w-4" />
                          Daftar Pelanggan
                        </Link>
                      </div>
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
