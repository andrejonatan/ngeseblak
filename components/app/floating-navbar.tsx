'use client';
import React from 'react';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { Menu, ShoppingCart } from 'lucide-react';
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
import { useCafeStatus } from '@/lib/hooks/use-cafe-status';
import { useUserInfo } from '@/lib/hooks/use-user-info';

const navItems = [
  { href: '/', label: 'Home' },
  { href: '/menu', label: 'Menu' },
  { href: '/order', label: 'Order' },
  { href: '/reservation', label: 'Reservation' },
  { href: '/events', label: 'Events' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
];

export function FloatingNavbar() {
  const pathname = usePathname();
  const cartCount = useCartStore((s) => s.totalItems());
  const cafeOpen = useCafeStatus();
  const { userInfo, clearInfo, isGuest } = useUserInfo();
  const [sheetOpen, setSheetOpen] = React.useState(false);
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);

  return (
    <motion.header
      initial={{ y: -16, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className="fixed left-0 right-0 top-3 z-50 px-3"
    >
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 rounded-2xl border border-luxury-gray-light/80 bg-luxury-dark/70 px-3 py-3 backdrop-blur">
        <Link href="/" className="flex items-center gap-3">
          <div className="flex items-baseline gap-1">
            <span className="font-playfair text-lg tracking-wide">Blossom</span>
            <span className="text-sm text-luxury-gold">Cafe</span>
          </div>
          <div className="hidden items-center gap-1 rounded-full border border-emerald-500/40 bg-black/60 px-2.5 py-1 text-[10px] font-medium text-emerald-200 sm:inline-flex">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
            </span>
            100% Veg
          </div>
          {cafeOpen !== null && (
            <div className={`hidden items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-medium sm:inline-flex ${cafeOpen ? 'border-emerald-500/40 bg-black/60 text-emerald-200' : 'border-red-500/40 bg-black/60 text-red-300'}`}>
              <span className={`relative flex h-1.5 w-1.5`}>
                {cafeOpen && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />}
                <span className={`relative inline-flex h-1.5 w-1.5 rounded-full ${cafeOpen ? 'bg-emerald-400' : 'bg-red-400'}`} />
              </span>
              {cafeOpen ? 'Open' : 'Closed'}
            </div>
          )}
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {navItems.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'rounded-xl px-3 py-2 text-sm transition-colors hover:text-luxury-gold',
                  active ? 'text-luxury-gold' : 'text-luxury-light/90'
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Link href="/cart" className="relative">
            <Button
              variant="outline"
              className="min-h-touch border-luxury-gray-light bg-luxury-gray/50 hover:border-luxury-gold hover:bg-luxury-gray"
            >
              <ShoppingCart className="h-4 w-4" />
              <span className="ml-2 hidden sm:inline">Cart</span>
              {mounted && cartCount > 0 && (
                <span className="ml-2 rounded-full bg-luxury-gold px-2 py-0.5 text-xs font-medium text-black">
                  {cartCount}
                </span>
              )}
            </Button>
          </Link>

          <div className="md:hidden">
            <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="outline"
                  className="min-h-touch border-luxury-gray-light bg-luxury-gray/50 hover:border-luxury-gold hover:bg-luxury-gray"
                  aria-label="Open menu"
                >
                  <Menu className="h-4 w-4" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="border-luxury-gray-light bg-luxury-dark text-luxury-light">
                <SheetHeader>
                  <SheetTitle className="text-luxury-light">Navigate</SheetTitle>
                </SheetHeader>
                <div className="mt-6 grid gap-2">
                  {navItems.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        'rounded-xl border border-luxury-gray-light bg-luxury-gray/40 px-4 py-3 text-sm hover:border-luxury-gold',
                        pathname === item.href && 'border-luxury-gold'
                      )}
                    >
                      {item.label}
                    </Link>
                  ))}
                  {isGuest ? (
                    <button
                      onClick={() => { setSheetOpen(false); setTimeout(clearInfo, 300); }}
                      className="mt-2 w-full rounded-xl border border-luxury-gold/40 bg-luxury-gold/10 px-4 py-3 text-sm text-luxury-gold hover:border-luxury-gold text-left"
                    >
                      👤 Sign In / Login
                    </button>
                  ) : (
                    <button
                      onClick={() => { setSheetOpen(false); setTimeout(clearInfo, 300); }}
                      className="mt-2 w-full rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400 hover:border-red-500/60 text-left"
                    >
                      👤 {userInfo.name || userInfo.phone || 'Guest'} · Sign Out
                    </button>
                  )}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </motion.header>
  );
}

