'use client';

import type { Metadata } from 'next';

import Image from 'next/image';
import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Search } from 'lucide-react';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { MENU_CATEGORIES, menuItemsSeed as menuItemsLocal } from '@/lib/menu/data';
import { useMenuItems } from '@/lib/hooks/use-menu-items';
import { useCafeStatus } from '@/lib/hooks/use-cafe-status';
import { PIZZA_ITEMS, COFFEE_ITEMS, CHINESE_ITEMS, type PizzaSize } from '@/lib/menu-data';
import { cn } from '@/lib/utils';
import { useCartStore } from '@/lib/cart/store';
import type { FoodCategory } from '@/lib/types';

export const metadata = {
  title: 'Full Menu | Pizza, Momos, Burgers, Chinese & More',
  description: 'Explore Blossom Cafe\'s full vegetarian menu in Paonta Sahib. Wood-fired pizzas, Chinese momos, burgers, pasta, shakes, coffee and more. Order online now!',
  openGraph: {
    title: 'Full Menu | Pizza, Momos, Burgers, Chinese & More | Blossom Cafe',
    description: 'Explore Blossom Cafe\'s full vegetarian menu in Paonta Sahib. Wood-fired pizzas, Chinese momos, burgers, pasta, shakes, coffee and more. Order online now!',
    url: 'https://blossomcafe.in/menu',
    siteName: 'Blossom Cafe',
    locale: 'en_IN',
    type: 'website',
  },
  alternates: {
    canonical: 'https://blossomcafe.in/menu',
  },
};



export default function MenuPage() {
  const menuItemsSeed = useMenuItems();
  const cafeOpen = useCafeStatus();
  const menuItemsLocal = useMenuItems();
  const [category, setCategory] = useState<FoodCategory | 'All'>('All');
  const [query, setQuery] = useState('');
  const add = useCartStore((s) => s.add);
  const [pizzaDialog, setPizzaDialog] = useState<{
    open: boolean;
    itemId?: string;
  }>({ open: false });
  const [coffeeDialog, setCoffeeDialog] = useState<{ open: boolean; itemId?: string }>({
    open: false,
  });
  const [chineseDialog, setChineseDialog] = useState<{ open: boolean; itemId?: string }>({
    open: false,
  });

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    const beveragesCategories: FoodCategory[] = ['Beverages', 'Coffee'];

    return menuItemsSeed
      .filter((m) => m.available)
      .filter((m) => {
        if (category === 'All') return true;
        if (category === 'Beverages') {
          return beveragesCategories.includes(m.category);
        }
        return m.category === category;
      })
      .filter((m) =>
        q.length === 0
          ? true
          : `${m.name} ${m.description}`.toLowerCase().includes(q)
      );
  }, [category, query, menuItemsSeed]);

  return (
    <div className="px-4 pb-16">
      <div className="mx-auto w-full max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="pt-6"
        >
          <h1 className="text-3xl sm:text-4xl">Menu</h1>
          <p className="mt-2 text-sm text-luxury-light/75">
            Search, filter, and add favourites to your cart.
          </p>
        </motion.div>

        <div className="mt-6 grid gap-3 rounded-2xl border border-luxury-gray-light bg-luxury-gray/40 p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-luxury-light/60" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search dishes..."
              className="min-h-touch border-luxury-gray-light bg-luxury-dark/40 pl-9 text-luxury-light placeholder:text-luxury-light/50"
            />
          </div>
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

        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <Card
              key={item.id}
              className="overflow-hidden border border-luxury-gray-light bg-luxury-gray/40 transition-colors hover:border-luxury-gold"
            >
              <div className="relative h-40 w-full">
                {item.imageUrl ? (
                  <Image src={item.imageUrl} alt={item.name} fill className="object-cover" />
                ) : (
                  <div className="h-full w-full bg-black/20" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] leading-none text-emerald-400">●</span>
                      <div className="truncate text-base font-semibold">{item.name}</div>
                    </div>
                    <div className="mt-1 text-xs text-luxury-light/80">{item.category}</div>
                  </div>
                  <div className="shrink-0 text-sm font-medium text-luxury-gold">₹{item.price}</div>
                </div>
              </div>
              <div className="space-y-3 p-4">
                <p className="text-sm text-luxury-light/75">{item.description}</p>
                <div className="flex items-center justify-between gap-3">
                  {item.badge === 'NEW' && (
                    <div className="rounded-full bg-luxury-gold/15 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-luxury-gold">
                      NEW
                    </div>
                  )}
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
                    className="min-h-touch bg-luxury-gold text-black hover:bg-luxury-gold-light"
                  >
                    Add
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {items.length === 0 && (
          <div className="mt-10 rounded-2xl border border-luxury-gray-light bg-luxury-gray/40 p-6 text-sm text-luxury-light/75">
            No items found. Try a different search or category.
          </div>
        )}
      </div>

      {/* Pizza dialog */}
      <PizzaDialog
        state={pizzaDialog}
        onOpenChange={(open) => setPizzaDialog((s) => ({ ...s, open }))}
      />

      {/* Coffee dialog */}
      <CoffeeDialog
        state={coffeeDialog}
        onOpenChange={(open) => setCoffeeDialog((s) => ({ ...s, open }))}
      />

      {/* Chinese dialog */}
      <ChineseDialog
        state={chineseDialog}
        onOpenChange={(open) => setChineseDialog((s) => ({ ...s, open }))}
      />
    </div>
  );
}

type DialogState = { open: boolean; itemId?: string };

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

  if (!item || !def) {
    return null;
  }

  const basePrice = def.prices[size];

  const toppingOptions: Record<
    PizzaSize,
    { id: string; label: string; extra: number }[]
  > = {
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
    setToppings((prev) =>
      prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]
    );
  }

  function handleAdd() {
    const toppingsLabel = toppings
      .map((id) => optionsForSize.find((o) => o.id === id)?.label)
      .filter(Boolean)
      .join(', ');
    const variantLabel = `${size}${toppingsLabel ? ` · ${toppingsLabel}` : ''}`;
    const perUnit = lineTotal / qty || basePrice;

    add(
      {
        ...item!,
        price: perUnit,
      },
      qty
    );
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
            {(['Regular', 'Medium', 'Large'] as PizzaSize[]).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => {
                  setSize(s);
                  setToppings([]);
                }}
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
            <div className="text-xs font-semibold text-luxury-light/80">
              Extra toppings for {size}
            </div>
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
              >
                −
              </Button>
              <div className="w-8 text-center text-sm">{qty}</div>
              <Button
                variant="outline"
                className="min-h-touch h-8 w-8 border-luxury-gray-light bg-luxury-dark/40"
                onClick={() => setQty((q) => Math.min(10, q + 1))}
              >
                +
              </Button>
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
            <div className="text-xs text-luxury-light/70">
              Total ({qty} {qty === 1 ? 'pizza' : 'pizzas'})
            </div>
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
    add(
      {
        ...item!,
        price,
      },
      1
    );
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
                {v === 'hot' ? 'Hot' : 'Cold'}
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
  const price =
    portion === 'half' && showHalf && def.halfPrice ? def.halfPrice : def.fullPrice;

  function handleAdd() {
    add(
      {
        ...item!,
        price,
      },
      1
    );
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
              Selected {showHalf ? (portion === 'half' ? 'Half' : 'Full') : 'Full only'}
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

