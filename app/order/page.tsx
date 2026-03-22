'use client';

import type { Metadata } from 'next';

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
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { MENU_CATEGORIES, menuItemsSeed as menuItemsLocal } from '@/lib/menu/data';
import { useMenuItems } from '@/lib/hooks/use-menu-items';
import { useCafeStatus } from '@/lib/hooks/use-cafe-status';
import { PIZZA_ITEMS, COFFEE_ITEMS, CHINESE_ITEMS } from '@/lib/menu-data';
import { useCartStore } from '@/lib/cart/store';
import type { FoodCategory } from '@/lib/types';
import { cn } from '@/lib/utils';

export const metadata = {
  title: 'Order Online | Fast Delivery in Paonta Sahib',
  description: 'Order food online from Blossom Cafe Paonta Sahib. Free delivery above ₹500. 100% vegetarian. Pizza, momos, burgers, Chinese and more delivered to your door.',
  openGraph: {
    title: 'Order Online | Fast Delivery in Paonta Sahib | Blossom Cafe',
    description: 'Order food online from Blossom Cafe Paonta Sahib. Free delivery above ₹500. 100% vegetarian. Pizza, momos, burgers, Chinese and more delivered to your door.',
    url: 'https://blossomcafe.in/order',
    siteName: 'Blossom Cafe',
    locale: 'en_IN',
    type: 'website',
  },
  alternates: {
    canonical: 'https://blossomcafe.in/order',
  },
};



type PizzaSize = 'Regular' | 'Medium' | 'Large';
type DialogState = { open: boolean; itemId?: string };

function formatInr(v: number) {
  return `₹${v.toFixed(0)}`;
}

// ─── Pizza Dialog ────────────────────────────────────────────────────────────
function PizzaDialog({
  state,
  onOpenChange,
}: {
  state: DialogState;
  onOpenChange: (open: boolean) => void;
}) {
  const add = useCartStore((s) => s.add);
  const item = state.itemId ? menuItemsLocal.find((m) => m.id === state.itemId) : undefined;
  const def = state.itemId ? PIZZA_ITEMS.find((p) => p.id === state.itemId) : undefined;
  const [size, setSize] = useState<PizzaSize>('Regular');
  const [qty, setQty] = useState(1);
  const [instructions, setInstructions] = useState('');
  const [toppings, setToppings] = useState<string[]>([]);

  if (!item || !def) return null;

  const basePrice = def.prices[size];

  const toppingOptions: Record<PizzaSize, { id: string; label: string; extra: number }[]> = {
    Regular: [
      { id: 'black-olives', label: 'Black Olives', extra: 30 },
      { id: 'onion', label: 'Onion', extra: 30 },
      { id: 'extra-cheese', label: 'Extra Cheese', extra: 30 },
    ],
    Medium: [
      { id: 'capsicum', label: 'Capsicum', extra: 50 },
      { id: 'paneer', label: 'Paneer', extra: 50 },
      { id: 'extra-cheese', label: 'Extra Cheese', extra: 50 },
    ],
    Large: [
      { id: 'mushroom', label: 'Mushroom', extra: 70 },
      { id: 'golden-corn', label: 'Golden Corn', extra: 70 },
      { id: 'fresh-tomato', label: 'Fresh Tomato', extra: 70 },
      { id: 'jalapeno', label: 'Jalapeno', extra: 70 },
      { id: 'extra-cheese', label: 'Extra Cheese', extra: 70 },
    ],
  };

  const optionsForSize = toppingOptions[size];
  const toppingsTotal =
    qty *
    toppings.reduce((sum, id) => {
      const opt = optionsForSize.find((o) => o.id === id);
      return sum + (opt?.extra ?? 0);
    }, 0);
  const lineTotal = qty * basePrice + toppingsTotal;

  function toggleTopping(id: string) {
    setToppings((prev) => (prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]));
  }

  function handleAdd() {
    const perUnit = lineTotal / qty || basePrice;
    add({ ...item!, price: perUnit }, qty);
    onOpenChange(false);
    setSize('Regular');
    setQty(1);
    setToppings([]);
    setInstructions('');
  }

  return (
    <Dialog open={state.open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-luxury-dark text-luxury-light">
        <DialogHeader>
          <DialogTitle>{item.name}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 text-sm">
          <div className="flex gap-2">
            {(['Regular', 'Medium', 'Large'] as PizzaSize[]).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => { setSize(s); setToppings([]); }}
                className={cn(
                  'flex-1 rounded-xl border px-3 py-2 text-xs',
                  size === s
                    ? 'border-luxury-gold bg-luxury-gray/60 text-luxury-gold'
                    : 'border-luxury-gray-light bg-luxury-gray/30 text-luxury-light'
                )}
              >
                <div className="font-medium">{s}</div>
                <div className="text-[11px] text-luxury-light/70">₹{def.prices[s]}</div>
              </button>
            ))}
          </div>

          <div>
            <div className="text-xs font-semibold text-luxury-light/80">Extra toppings for {size}</div>
            <div className="mt-2 space-y-2">
              {optionsForSize.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => toggleTopping(opt.id)}
                  className={cn(
                    'flex w-full items-center justify-between rounded-lg border px-3 py-2 text-xs',
                    toppings.includes(opt.id)
                      ? 'border-luxury-gold bg-luxury-gray/60'
                      : 'border-luxury-gray-light bg-luxury-gray/30'
                  )}
                >
                  <span>{opt.label}</span>
                  <span className="text-luxury-gold">+₹{opt.extra}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-[auto_1fr] items-center gap-3">
            <span className="text-xs text-luxury-light/75">Quantity</span>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                className="min-h-touch h-8 w-8 border-luxury-gray-light bg-luxury-dark/40"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
              >−</Button>
              <div className="w-8 text-center text-sm">{qty}</div>
              <Button
                variant="outline"
                className="min-h-touch h-8 w-8 border-luxury-gray-light bg-luxury-dark/40"
                onClick={() => setQty((q) => Math.min(10, q + 1))}
              >+</Button>
            </div>
          </div>

          <div className="grid gap-2">
            <span className="text-xs text-luxury-light/75">Special instructions</span>
            <Textarea
              rows={2}
              placeholder="E.g. Extra crispy base, cut into 8 slices"
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              className="min-h-touch border-luxury-gray-light bg-luxury-dark/40 text-xs text-luxury-light"
            />
          </div>

          <div className="mt-2 flex items-center justify-between gap-3">
            <div className="text-xs text-luxury-light/70">Total ({qty} {qty === 1 ? 'pizza' : 'pizzas'})</div>
            <div className="text-lg font-semibold text-luxury-gold">₹{lineTotal}</div>
          </div>

          <Button
            className="mt-1 min-h-touch w-full bg-luxury-gold text-black hover:bg-luxury-gold-light"
            onClick={handleAdd}
          >
            Add to cart · ₹{lineTotal}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ─── Coffee Dialog ───────────────────────────────────────────────────────────
function CoffeeDialog({
  state,
  onOpenChange,
}: {
  state: DialogState;
  onOpenChange: (open: boolean) => void;
}) {
  const add = useCartStore((s) => s.add);
  const item = state.itemId ? menuItemsLocal.find((m) => m.id === state.itemId) : undefined;
  const def = state.itemId ? COFFEE_ITEMS.find((c) => c.id === state.itemId) : undefined;
  const [variant, setVariant] = useState<'hot' | 'cold'>('hot');

  if (!item || !def) return null;

  const price = variant === 'hot' ? def.hotPrice : def.coldPrice;

  function handleAdd() {
    add({ ...item!, price }, 1);
    onOpenChange(false);
  }

  return (
    <Dialog open={state.open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-luxury-dark text-luxury-light">
        <DialogHeader>
          <DialogTitle>{item.name}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 text-sm">
          <div className="flex gap-2">
            {(['hot', 'cold'] as const).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setVariant(v)}
                className={cn(
                  'flex-1 rounded-xl border px-3 py-2 text-xs uppercase tracking-wide',
                  variant === v
                    ? 'border-luxury-gold bg-luxury-gray/60 text-luxury-gold'
                    : 'border-luxury-gray-light bg-luxury-gray/30 text-luxury-light'
                )}
              >
                {v === 'hot' ? '☕ Hot' : '🧊 Cold'}
              </button>
            ))}
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs text-luxury-light/70">Price</span>
            <span className="text-lg font-semibold text-luxury-gold">₹{price}</span>
          </div>
          <Button
            className="min-h-touch w-full bg-luxury-gold text-black hover:bg-luxury-gold-light"
            onClick={handleAdd}
          >
            Add to cart · ₹{price}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ─── Chinese Dialog ──────────────────────────────────────────────────────────
function ChineseDialog({
  state,
  onOpenChange,
}: {
  state: DialogState;
  onOpenChange: (open: boolean) => void;
}) {
  const add = useCartStore((s) => s.add);
  const item = state.itemId ? menuItemsLocal.find((m) => m.id === state.itemId) : undefined;
  const def = state.itemId ? CHINESE_ITEMS.find((c) => c.id === state.itemId) : undefined;
  const [portion, setPortion] = useState<'half' | 'full'>('full');

  if (!item || !def) return null;

  const showHalf = def.hasHalf && typeof def.halfPrice === 'number';
  const price = portion === 'half' && showHalf && def.halfPrice ? def.halfPrice : def.fullPrice;

  function handleAdd() {
    add({ ...item!, price }, 1);
    onOpenChange(false);
  }

  return (
    <Dialog open={state.open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-luxury-dark text-luxury-light">
        <DialogHeader>
          <DialogTitle>{item.name}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 text-sm">
          <div className="flex gap-2">
            {showHalf && (
              <button
                type="button"
                onClick={() => setPortion('half')}
                className={cn(
                  'flex-1 rounded-xl border px-3 py-2 text-xs uppercase tracking-wide',
                  portion === 'half'
                    ? 'border-luxury-gold bg-luxury-gray/60 text-luxury-gold'
                    : 'border-luxury-gray-light bg-luxury-gray/30 text-luxury-light'
                )}
              >
                Half · ₹{def.halfPrice}
              </button>
            )}
            <button
              type="button"
              onClick={() => setPortion('full')}
              className={cn(
                'flex-1 rounded-xl border px-3 py-2 text-xs uppercase tracking-wide',
                (!showHalf || portion === 'full')
                  ? 'border-luxury-gold bg-luxury-gray/60 text-luxury-gold'
                  : 'border-luxury-gray-light bg-luxury-gray/30 text-luxury-light'
              )}
            >
              Full · ₹{def.fullPrice}
            </button>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs text-luxury-light/70">
              {showHalf ? (portion === 'half' ? 'Half portion' : 'Full portion') : 'Full only'}
            </span>
            <span className="text-lg font-semibold text-luxury-gold">₹{price}</span>
          </div>
          <Button
            className="min-h-touch w-full bg-luxury-gold text-black hover:bg-luxury-gold-light"
            onClick={handleAdd}
          >
            Add to cart · ₹{price}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ─── Cart Contents ───────────────────────────────────────────────────────────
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
          <Button variant="ghost" className="min-h-touch" onClick={onClose} aria-label="Close cart">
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
          <Card key={l.itemId} className="border border-luxury-gray-light bg-luxury-gray/40 p-3 transition-colors hover:border-luxury-gold">
            <div className="flex items-start gap-3">
              <div className="relative h-12 w-12 overflow-hidden rounded-xl border border-luxury-gray-light bg-black/20">
                {l.imageUrl ? <Image src={l.imageUrl} alt={l.name} fill className="object-cover" /> : null}
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-medium">{l.name}</div>
                <div className="mt-1 text-xs text-luxury-light/70">{formatInr(l.unitPrice)}</div>
                <div className="mt-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Button variant="outline" className="min-h-touch border-luxury-gray-light bg-luxury-dark/30" onClick={() => dec(l.itemId)}>−</Button>
                    <div className="w-8 text-center text-sm">{l.qty}</div>
                    <Button variant="outline" className="min-h-touch border-luxury-gray-light bg-luxury-dark/30" onClick={() => inc(l.itemId)}>+</Button>
                  </div>
                  <Button variant="ghost" className="min-h-touch text-luxury-light/70 hover:text-luxury-gold" onClick={() => remove(l.itemId)}>Remove</Button>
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

// ─── Order Page ──────────────────────────────────────────────────────────────
export default function OrderPage() {
  const menuItemsSeed = useMenuItems();
  const cafeOpen = useCafeStatus();
  const [category, setCategory] = useState<FoodCategory | 'All'>('All');
  const [query, setQuery] = useState('');
  const add = useCartStore((s) => s.add);
  const cartCount = useCartStore((s) => s.totalItems());
  const subtotal = useCartStore((s) => s.subtotal());
  const [pizzaDialog, setPizzaDialog] = useState<DialogState>({ open: false });
  const [coffeeDialog, setCoffeeDialog] = useState<DialogState>({ open: false });
  const [chineseDialog, setChineseDialog] = useState<DialogState>({ open: false });

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    return menuItemsSeed
      .filter((m) => {
      if (category === 'All') return true;
      if (category === 'Beverages') return ['Beverages', 'Coffee'].includes(m.category);
      return m.category === category;
    })
      .filter((m) => (q ? `${m.name} ${m.description}`.toLowerCase().includes(q) : true));
  }, [category, query, menuItemsSeed]);

  return (
    <div className="px-4 pb-24">
      <div className="mx-auto grid w-full max-w-6xl gap-6 pt-6 lg:grid-cols-[1fr_380px]">
        <div>
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
            {cafeOpen === false && (
            <div className="mb-6 flex items-center gap-3 rounded-2xl border border-red-500/40 bg-red-500/10 px-5 py-4">
              <span className="text-2xl">🔴</span>
              <div>
                <div className="font-semibold text-red-400">Restaurant is Currently Closed</div>
                <div className="text-xs text-luxury-light/60 mt-0.5">We are not accepting orders right now. Please check back later.</div>
              </div>
            </div>
          )}
          <h1 className="text-3xl sm:text-4xl">Order online</h1>
            <p className="mt-2 text-sm text-luxury-light/75">Browse the menu and build your cart.</p>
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
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] leading-none text-emerald-400">●</span>
                          <div className="truncate text-sm font-semibold">{item.name}</div>
                        </div>
                        <div className="mt-1 text-xs text-luxury-light/70">{item.category}</div>
                      </div>
                      <div className="shrink-0 text-sm font-medium text-luxury-gold">₹{item.price}</div>
                    </div>
                    <div className="mt-2 text-xs text-luxury-light/75">{item.description}</div>
                    <div className="mt-3 flex items-center justify-between gap-3">
                      {item.badge === 'NEW' && (
                        <div className="rounded-full bg-luxury-gold/15 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-luxury-gold">
                          NEW
                        </div>
                      )}
                      {(!item.available || cafeOpen === false) ? (
                        <span className="ml-auto rounded-full bg-red-500/20 px-3 py-1.5 text-xs font-semibold text-red-400">
                          {cafeOpen === false ? 'Cafe Closed' : 'Unavailable'}
                        </span>
                      ) : (
                      <Button
                        onClick={() => {
                          if (item.category === 'Pizza') {
                            setPizzaDialog({ open: true, itemId: item.id });
                          } else if (item.category === 'Coffee') {
                            setCoffeeDialog({ open: true, itemId: item.id });
                          } else if (item.category === 'Chinese') {
                            setChineseDialog({ open: true, itemId: item.id });
                          } else {
                            add(item, 1);
                          }
                        }}
                        className="ml-auto min-h-touch bg-luxury-gold text-black hover:bg-luxury-gold-light"
                      >
                        Add
                      </Button>
                      )}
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

      {/* Mobile sticky bar */}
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

      {/* Dialogs */}
      <PizzaDialog
        state={pizzaDialog}
        onOpenChange={(open) => setPizzaDialog((s) => ({ ...s, open }))}
      />
      <CoffeeDialog
        state={coffeeDialog}
        onOpenChange={(open) => setCoffeeDialog((s) => ({ ...s, open }))}
      />
      <ChineseDialog
        state={chineseDialog}
        onOpenChange={(open) => setChineseDialog((s) => ({ ...s, open }))}
      />
    </div>
  );
}
