'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ShoppingBag, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { MENU_CATEGORIES, menuItemsSeed } from '@/lib/menu/data';
import { useCartStore } from '@/lib/cart/store';
import type { FoodCategory } from '@/lib/types';
import { cn } from '@/lib/utils';

function formatInr(v: number) {
  return `₹${v.toFixed(0)}`;
}

function CartContents({ onClose }: { onClose?: () => void }) {
  const lines = useCartStore((s) => s.lines);
  const inc = useCartStore((s) => s.inc);
  const dec = useCartStore((s) => s.dec);
  const remove = useCartStore((s) => s.remove);
  const subtotal = useCartStore((s) => s.subtotal());

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between">
        <div className="text-lg font-semibold">Your cart</div>
        {onClose && (
          <Button
            variant="ghost"
            className="min-h-touch"
            onClick={onClose}
            aria-label="Close cart"
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>
      <Separator className="my-4 bg-luxury-gray-light" />

      <div className="flex-1 space-y-3 overflow-auto pr-1">
        {lines.length === 0 && (
          <div className="rounded-2xl border border-luxury-gray-light bg-luxury-gray/40 p-4 text-sm text-luxury-light/75">
            Your cart is empty. Add something delicious.
          </div>
        )}

        {lines.map((l) => (
          <Card
            key={l.itemId}
            className="border border-luxury-gray-light bg-luxury-gray/40 p-3 transition-colors hover:border-luxury-gold"
          >
            <div className="flex items-start gap-3">
              <div className="relative h-12 w-12 overflow-hidden rounded-xl border border-luxury-gray-light bg-black/20">
                {l.imageUrl ? (
                  <Image src={l.imageUrl} alt={l.name} fill className="object-cover" />
                ) : null}
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-medium">{l.name}</div>
                <div className="mt-1 text-xs text-luxury-light/70">
                  {formatInr(l.unitPrice)} · {l.dietary === 'veg' ? 'Veg' : 'Non-veg'}
                </div>
                <div className="mt-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      className="min-h-touch border-luxury-gray-light bg-luxury-dark/30"
                      onClick={() => dec(l.itemId)}
                    >
                      −
                    </Button>
                    <div className="w-8 text-center text-sm">{l.qty}</div>
                    <Button
                      variant="outline"
                      className="min-h-touch border-luxury-gray-light bg-luxury-dark/30"
                      onClick={() => inc(l.itemId)}
                    >
                      +
                    </Button>
                  </div>
                  <Button
                    variant="ghost"
                    className="min-h-touch text-luxury-light/70 hover:text-luxury-gold"
                    onClick={() => remove(l.itemId)}
                  >
                    Remove
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="mt-4 rounded-2xl border border-luxury-gray-light bg-luxury-gray/40 p-4">
        <div className="flex items-center justify-between text-sm">
          <span className="text-luxury-light/80">Subtotal</span>
          <span className="font-medium">{formatInr(subtotal)}</span>
        </div>
        <Link href="/cart" onClick={onClose}>
          <Button className="mt-4 min-h-touch w-full bg-luxury-gold text-black hover:bg-luxury-gold-light">
            Review cart
          </Button>
        </Link>
      </div>
    </div>
  );
}

export default function OrderPage() {
  const [category, setCategory] = useState<FoodCategory | 'All'>('All');
  const [query, setQuery] = useState('');
  const add = useCartStore((s) => s.add);
  const cartCount = useCartStore((s) => s.totalItems());
  const subtotal = useCartStore((s) => s.subtotal());

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    return menuItemsSeed
      .filter((m) => m.available)
      .filter((m) => (category === 'All' ? true : m.category === category))
      .filter((m) => (q ? `${m.name} ${m.description}`.toLowerCase().includes(q) : true));
  }, [category, query]);

  return (
    <div className="px-4 pb-24">
      <div className="mx-auto grid w-full max-w-6xl gap-6 pt-6 lg:grid-cols-[1fr_380px]">
        <div>
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
            <h1 className="text-3xl sm:text-4xl">Order online</h1>
            <p className="mt-2 text-sm text-luxury-light/75">
              Browse the menu and build your cart.
            </p>
          </motion.div>

          <div className="mt-6 grid gap-3 rounded-2xl border border-luxury-gray-light bg-luxury-gray/40 p-4">
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search dishes..."
              className="min-h-touch border-luxury-gray-light bg-luxury-dark/40 text-luxury-light placeholder:text-luxury-light/50"
            />
            <Tabs value={category} onValueChange={(v) => setCategory(v as any)}>
              <TabsList className="h-auto w-full flex-wrap justify-start gap-2 bg-transparent p-0">
                <TabsTrigger
                  value="All"
                  className="min-h-touch rounded-xl border border-luxury-gray-light bg-luxury-dark/30 text-luxury-light data-[state=active]:border-luxury-gold data-[state=active]:bg-luxury-gray/50"
                >
                  All
                </TabsTrigger>
                {MENU_CATEGORIES.map((c) => (
                  <TabsTrigger
                    key={c}
                    value={c}
                    className="min-h-touch rounded-xl border border-luxury-gray-light bg-luxury-dark/30 text-luxury-light data-[state=active]:border-luxury-gold data-[state=active]:bg-luxury-gray/50"
                  >
                    {c}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {items.map((item) => (
              <Card
                key={item.id}
                className="overflow-hidden border border-luxury-gray-light bg-luxury-gray/40 transition-colors hover:border-luxury-gold"
              >
                <div className="flex">
                  <div className="relative h-28 w-28 shrink-0">
                    {item.imageUrl ? (
                      <Image src={item.imageUrl} alt={item.name} fill className="object-cover" />
                    ) : (
                      <div className="h-full w-full bg-black/20" />
                    )}
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col p-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="truncate text-sm font-semibold">{item.name}</div>
                        <div className="mt-1 text-xs text-luxury-light/70">{item.category}</div>
                      </div>
                      <div className="shrink-0 text-sm font-medium text-luxury-gold">₹{item.price}</div>
                    </div>
                    <div className="mt-2 text-xs text-luxury-light/75">{item.description}</div>
                    <div className="mt-3 flex items-center justify-between gap-3">
                      <div
                        className={cn(
                          'rounded-full px-2.5 py-1 text-[11px]',
                          item.dietary === 'veg'
                            ? 'bg-emerald-500/15 text-emerald-200'
                            : 'bg-rose-500/15 text-rose-200'
                        )}
                      >
                        {item.dietary === 'veg' ? 'Veg' : 'Non-veg'}
                      </div>
                      <Button
                        onClick={() => add(item, 1)}
                        className="min-h-touch bg-luxury-gold text-black hover:bg-luxury-gold-light"
                      >
                        Add
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>

        <aside className="hidden lg:block">
          <div className="sticky top-24 h-[calc(100dvh-7rem)] rounded-2xl border border-luxury-gray-light bg-luxury-gray/40 p-4">
            <CartContents />
          </div>
        </aside>
      </div>

      <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-luxury-gray-light bg-luxury-dark/90 px-4 py-3 backdrop-blur lg:hidden">
        <div className="mx-auto flex w-full max-w-6xl items-center gap-3">
          <div className="min-w-0 flex-1">
            <div className="text-sm font-medium">{cartCount} items</div>
            <div className="text-xs text-luxury-light/70">{formatInr(subtotal)}</div>
          </div>
          <Sheet>
            <SheetTrigger asChild>
              <Button
                className={cn(
                  'min-h-touch bg-luxury-gold text-black hover:bg-luxury-gold-light',
                  cartCount === 0 && 'opacity-60'
                )}
                disabled={cartCount === 0}
              >
                <ShoppingBag className="mr-2 h-4 w-4" />
                View cart
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="border-luxury-gray-light bg-luxury-dark text-luxury-light">
              <CartContents />
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </div>
  );
}

