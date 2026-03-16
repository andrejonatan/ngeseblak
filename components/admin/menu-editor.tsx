'use client';

import Image from 'next/image';
import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Save, Trash2 } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { MENU_CATEGORIES, menuItemsSeed } from '@/lib/menu/data';
import type { MenuItem } from '@/lib/types';

export function AdminMenuEditor() {
  const [items, setItems] = useState<MenuItem[]>(menuItemsSeed);
  const [draft, setDraft] = useState<Partial<MenuItem>>({
    category: MENU_CATEGORIES[0],
    dietary: 'veg',
    available: true,
    featured: false,
  });

  const sorted = useMemo(
    () => [...items].sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured))),
    [items]
  );

  return (
    <div className="px-4 pb-16">
      <div className="mx-auto w-full max-w-6xl pt-6">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
          <h1 className="text-3xl sm:text-4xl">Menu editor</h1>
          <p className="mt-2 text-sm text-luxury-light/75">
            Add/edit/delete items, upload images, toggle available/featured. (UI wired; persist to Supabase next.)
          </p>
        </motion.div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[420px_1fr]">
          <Card className="border border-luxury-gray-light bg-luxury-gray/40 p-4">
            <div className="text-sm font-semibold">Add item</div>
            <div className="mt-4 grid gap-3">
              <div className="grid gap-2">
                <Label>Name</Label>
                <Input className="min-h-touch border-luxury-gray-light bg-luxury-dark/40 text-luxury-light" value={draft.name ?? ''} onChange={(e) => setDraft((p) => ({ ...p, name: e.target.value }))} />
              </div>
              <div className="grid gap-2">
                <Label>Description</Label>
                <Input className="min-h-touch border-luxury-gray-light bg-luxury-dark/40 text-luxury-light" value={draft.description ?? ''} onChange={(e) => setDraft((p) => ({ ...p, description: e.target.value }))} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="grid gap-2">
                  <Label>Price (INR)</Label>
                  <Input className="min-h-touch border-luxury-gray-light bg-luxury-dark/40 text-luxury-light" value={draft.price?.toString() ?? ''} onChange={(e) => setDraft((p) => ({ ...p, price: Number(e.target.value || 0) }))} />
                </div>
                <div className="grid gap-2">
                  <Label>Dietary</Label>
                  <Select value={String(draft.dietary ?? 'veg')} onValueChange={(v) => setDraft((p) => ({ ...p, dietary: v as any }))}>
                    <SelectTrigger className="min-h-touch border-luxury-gray-light bg-luxury-dark/40 text-luxury-light">
                      <SelectValue placeholder="Select" />
                    </SelectTrigger>
                    <SelectContent className="border-luxury-gray-light bg-luxury-dark text-luxury-light">
                      <SelectItem value="veg">Veg</SelectItem>
                      <SelectItem value="non-veg">Non-veg</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid gap-2">
                <Label>Category</Label>
                <Select value={String(draft.category ?? MENU_CATEGORIES[0])} onValueChange={(v) => setDraft((p) => ({ ...p, category: v as any }))}>
                  <SelectTrigger className="min-h-touch border-luxury-gray-light bg-luxury-dark/40 text-luxury-light">
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                  <SelectContent className="border-luxury-gray-light bg-luxury-dark text-luxury-light">
                    {MENU_CATEGORIES.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-2">
                <Label>Image upload</Label>
                <Input className="min-h-touch border-luxury-gray-light bg-luxury-dark/40 text-luxury-light" type="file" accept="image/*" />
                <div className="text-xs text-luxury-light/60">
                  Upload UI ready. Configure Supabase Storage to persist.
                </div>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-luxury-gray-light bg-luxury-dark/20 px-4 py-3">
                <div className="text-sm">Available</div>
                <Switch checked={Boolean(draft.available)} onCheckedChange={(v) => setDraft((p) => ({ ...p, available: v }))} />
              </div>
              <div className="flex items-center justify-between rounded-xl border border-luxury-gray-light bg-luxury-dark/20 px-4 py-3">
                <div className="text-sm">Featured</div>
                <Switch checked={Boolean(draft.featured)} onCheckedChange={(v) => setDraft((p) => ({ ...p, featured: v }))} />
              </div>

              <Button
                className="min-h-touch bg-luxury-gold text-black hover:bg-luxury-gold-light"
                onClick={() => {
                  const name = (draft.name ?? '').trim();
                  const description = (draft.description ?? '').trim();
                  const price = Number(draft.price ?? 0);
                  if (!name || !description || !price) return;
                  const item: MenuItem = {
                    id: `m_${Date.now()}`,
                    name,
                    description,
                    price,
                    category: draft.category as any,
                    dietary: draft.dietary as any,
                    available: Boolean(draft.available),
                    featured: Boolean(draft.featured),
                    imageUrl: draft.imageUrl,
                  };
                  setItems((p) => [item, ...p]);
                  setDraft({ category: MENU_CATEGORIES[0], dietary: 'veg', available: true, featured: false });
                }}
              >
                <Plus className="mr-2 h-4 w-4" />
                Add item
              </Button>
            </div>
          </Card>

          <div className="space-y-3">
            {sorted.map((item) => (
              <Card key={item.id} className="border border-luxury-gray-light bg-luxury-gray/40 p-4 transition-colors hover:border-luxury-gold">
                <div className="flex gap-4">
                  <div className="relative h-16 w-16 overflow-hidden rounded-2xl border border-luxury-gray-light bg-black/20">
                    {item.imageUrl ? <Image src={item.imageUrl} alt={item.name} fill className="object-cover" /> : null}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="truncate text-sm font-semibold">
                          {item.name}{' '}
                          {item.featured ? <span className="text-xs text-luxury-gold">(Featured)</span> : null}
                        </div>
                        <div className="mt-1 text-xs text-luxury-light/70">
                          {item.category} · {item.dietary} · ₹{item.price}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          className="min-h-touch border-luxury-gray-light bg-luxury-dark/30 hover:border-luxury-gold"
                          onClick={() => {}}
                        >
                          <Save className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          className="min-h-touch border-luxury-gray-light bg-luxury-dark/30 hover:border-luxury-gold"
                          onClick={() => setItems((p) => p.filter((x) => x.id !== item.id))}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <div className="mt-2 text-sm text-luxury-light/75">{item.description}</div>
                    <div className="mt-3 grid gap-2 sm:grid-cols-2">
                      <div className="flex items-center justify-between rounded-xl border border-luxury-gray-light bg-luxury-dark/20 px-4 py-3">
                        <div className="text-sm">Available</div>
                        <Switch
                          checked={item.available}
                          onCheckedChange={(v) =>
                            setItems((p) => p.map((x) => (x.id === item.id ? { ...x, available: v } : x)))
                          }
                        />
                      </div>
                      <div className="flex items-center justify-between rounded-xl border border-luxury-gray-light bg-luxury-dark/20 px-4 py-3">
                        <div className="text-sm">Featured</div>
                        <Switch
                          checked={Boolean(item.featured)}
                          onCheckedChange={(v) =>
                            setItems((p) => p.map((x) => (x.id === item.id ? { ...x, featured: v } : x)))
                          }
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

