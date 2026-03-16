'use client';

import Image from 'next/image';
import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Search } from 'lucide-react';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { MENU_CATEGORIES, menuItemsSeed } from '@/lib/menu/data';
import { cn } from '@/lib/utils';
import { useCartStore } from '@/lib/cart/store';
import type { FoodCategory } from '@/lib/types';

export default function MenuPage() {
  const [category, setCategory] = useState<FoodCategory | 'All'>('All');
  const [query, setQuery] = useState('');
  const [vegOnly, setVegOnly] = useState(false);
  const add = useCartStore((s) => s.add);

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    return menuItemsSeed
      .filter((m) => m.available)
      .filter((m) => (category === 'All' ? true : m.category === category))
      .filter((m) => (vegOnly ? m.dietary === 'veg' : true))
      .filter((m) =>
        q.length === 0
          ? true
          : `${m.name} ${m.description}`.toLowerCase().includes(q)
      );
  }, [category, query, vegOnly]);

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
          <div className="grid gap-3 md:grid-cols-[1fr_auto] md:items-center">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-luxury-light/60" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search dishes..."
                className="min-h-touch border-luxury-gray-light bg-luxury-dark/40 pl-9 text-luxury-light placeholder:text-luxury-light/50"
              />
            </div>
            <div className="flex items-center justify-between gap-3 rounded-xl border border-luxury-gray-light bg-luxury-dark/30 px-4 py-3">
              <div className="space-y-0.5">
                <Label className="text-sm">Veg only</Label>
                <div className="text-xs text-luxury-light/65">Hide non-veg items</div>
              </div>
              <Switch checked={vegOnly} onCheckedChange={setVegOnly} />
            </div>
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
                    <div className="truncate text-base font-semibold">{item.name}</div>
                    <div className="mt-1 text-xs text-luxury-light/80">{item.category}</div>
                  </div>
                  <div className="shrink-0 text-sm font-medium text-luxury-gold">₹{item.price}</div>
                </div>
              </div>
              <div className="space-y-3 p-4">
                <p className="text-sm text-luxury-light/75">{item.description}</p>
                <div className="flex items-center justify-between gap-3">
                  <div
                    className={cn(
                      'rounded-full px-3 py-1 text-xs',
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
            </Card>
          ))}
        </div>

        {items.length === 0 && (
          <div className="mt-10 rounded-2xl border border-luxury-gray-light bg-luxury-gray/40 p-6 text-sm text-luxury-light/75">
            No items found. Try a different search or category.
          </div>
        )}
      </div>
    </div>
  );
}

