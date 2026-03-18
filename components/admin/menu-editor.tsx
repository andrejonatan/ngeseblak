'use client';

import Image from 'next/image';
import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Search, RefreshCw, Wifi, WifiOff, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { MENU_CATEGORIES, menuItemsSeed } from '@/lib/menu/data';
import { supabase } from '@/lib/supabase/client';
import type { MenuItem } from '@/lib/types';
import type { FoodCategory } from '@/lib/types';

export function AdminMenuEditor() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [synced, setSynced] = useState(false);
  const [category, setCategory] = useState<FoodCategory | 'All'>('All');
  const [query, setQuery] = useState('');
  const [editingPrice, setEditingPrice] = useState<string | null>(null);
  const [priceInput, setPriceInput] = useState('');
  const [saved, setSaved] = useState<string | null>(null);
  const [saving, setSaving] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Load items from Supabase on mount
  useEffect(() => {
    loadItems();
  }, []);

  async function loadItems() {
    setLoading(true);
    setError(null);
    try {
      const { data, error: sbError } = await supabase
        .from('menu_items')
        .select('*')
        .order('category')
        .order('sort_order');

      if (sbError) throw sbError;

      if (data && data.length > 0) {
        // Map Supabase data to MenuItem format
        const mapped: MenuItem[] = data.map((row: any) => ({
          id: row.id,
          name: row.name,
          price: Number(row.price),
          category: row.category as FoodCategory,
          imageUrl: row.image_url || '',
          available: row.is_available ?? true,
          description: row.description || '',
          tags: row.tags || [],
          dietary: row.dietary || undefined,
        }));
        setItems(mapped);
        setSynced(true);
      } else {
        // Supabase table is empty — seed it with local data
        await seedSupabase();
      }
    } catch (err) {
      console.error('Failed to load from Supabase:', err);
      // Fallback to local data
      setItems(menuItemsSeed);
      setSynced(false);
      setError('Using local data — Supabase connection failed');
    } finally {
      setLoading(false);
    }
  }

  async function seedSupabase() {
    try {
      const toInsert = menuItemsSeed.map((item) => ({
        id: item.id,
        name: item.name,
        slug: item.id,
        price: item.price,
        category: item.category,
        image_url: item.imageUrl || null,
        is_available: item.available ?? true,
        is_veg: true,
        is_featured: false,
        sort_order: 0,
        description: '',
        tags: [],
        customizations: null,
      }));

      const { error: insertError } = await supabase
        .from('menu_items')
        .upsert(toInsert, { onConflict: 'id' });

      if (insertError) throw insertError;

      setItems(menuItemsSeed);
      setSynced(true);
    } catch (err) {
      console.error('Seed failed:', err);
      setItems(menuItemsSeed);
      setSynced(false);
    }
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items
      .filter((m) => (category === 'All' ? true : m.category === category))
      .filter((m) => (q ? m.name.toLowerCase().includes(q) : true));
  }, [items, category, query]);

  const unavailableCount = items.filter((i) => !i.available).length;

  async function toggleAvailable(id: string) {
    const item = items.find((x) => x.id === id);
    if (!item) return;

    const newValue = !item.available;

    // Optimistic update
    setItems((prev) =>
      prev.map((x) => (x.id === id ? { ...x, available: newValue } : x))
    );
    setSaving(id);

    try {
      const { error: sbError } = await supabase
        .from('menu_items')
        .update({ is_available: newValue, updated_at: new Date().toISOString() })
        .eq('id', id);

      if (sbError) throw sbError;

      setSaved(id);
      setTimeout(() => setSaved(null), 2000);
    } catch (err) {
      // Revert on failure
      setItems((prev) =>
        prev.map((x) => (x.id === id ? { ...x, available: !newValue } : x))
      );
      setError('Failed to save — check your connection');
      setTimeout(() => setError(null), 3000);
    } finally {
      setSaving(null);
    }
  }

  function startEditPrice(item: MenuItem) {
    setEditingPrice(item.id);
    setPriceInput(String(item.price));
  }

  async function savePrice(id: string) {
    const newPrice = Number(priceInput);
    if (isNaN(newPrice) || newPrice <= 0) {
      setEditingPrice(null);
      return;
    }

    // Optimistic update
    setItems((prev) =>
      prev.map((x) => (x.id === id ? { ...x, price: newPrice } : x))
    );
    setEditingPrice(null);
    setSaving(id);

    try {
      const { error: sbError } = await supabase
        .from('menu_items')
        .update({ price: newPrice, updated_at: new Date().toISOString() })
        .eq('id', id);

      if (sbError) throw sbError;

      setSaved(id);
      setTimeout(() => setSaved(null), 2000);
    } catch (err) {
      setError('Failed to save price — check your connection');
      setTimeout(() => setError(null), 3000);
    } finally {
      setSaving(null);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-2 border-luxury-gold border-t-transparent" />
          <p className="text-sm text-luxury-light/60">Loading menu from Supabase...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 pb-16">
      <div className="mx-auto w-full max-w-6xl pt-6">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
            <Link href="/admin/dashboard" className="flex h-9 w-9 items-center justify-center rounded-xl border border-luxury-gray-light bg-luxury-dark/30 text-luxury-light/70 hover:border-luxury-gold hover:text-luxury-gold transition-colors">
              <ArrowLeft className="h-4 w-4"/>
            </Link>
            <div>
              <h1 className="text-3xl sm:text-4xl">Menu Editor</h1>
              <p className="mt-2 text-sm text-luxury-light/75">
                Toggle availability and update prices — changes save to website instantly.
              </p>
            </div>
            </div>
            <div className="flex items-center gap-2">
              {/* Sync status */}
              <div
                className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs ${
                  synced
                    ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
                    : 'border-red-500/30 bg-red-500/10 text-red-400'
                }`}
              >
                {synced ? (
                  <Wifi className="h-3 w-3" />
                ) : (
                  <WifiOff className="h-3 w-3" />
                )}
                {synced ? 'Live' : 'Offline'}
              </div>
              {/* Refresh button */}
              <button
                onClick={loadItems}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-luxury-gray-light bg-luxury-dark/30 text-luxury-light/60 transition-colors hover:border-luxury-gold hover:text-luxury-gold"
                title="Refresh from Supabase"
              >
                <RefreshCw className="h-4 w-4" />
              </button>
            </div>
          </div>
        </motion.div>

        {/* Error banner */}
        {error && (
          <div className="mt-3 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm text-red-400">
            ⚠️ {error}
          </div>
        )}

        {/* Stats bar */}
        <div className="mt-4 flex flex-wrap gap-3">
          <div className="rounded-xl border border-luxury-gray-light bg-luxury-gray/40 px-4 py-2 text-sm">
            <span className="text-luxury-light/60">Total items: </span>
            <span className="font-semibold text-luxury-gold">{items.length}</span>
          </div>
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-sm">
            <span className="text-luxury-light/60">Available: </span>
            <span className="font-semibold text-emerald-400">
              {items.length - unavailableCount}
            </span>
          </div>
          {unavailableCount > 0 && (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm">
              <span className="text-luxury-light/60">Unavailable: </span>
              <span className="font-semibold text-red-400">{unavailableCount}</span>
            </div>
          )}
          {synced && (
            <div className="rounded-xl border border-luxury-gold/20 bg-luxury-gold/5 px-4 py-2 text-sm">
              <span className="text-luxury-light/60">Source: </span>
              <span className="font-semibold text-luxury-gold">Supabase ✓</span>
            </div>
          )}
        </div>

        {/* Filters */}
        <div className="mt-4 grid gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-luxury-light/40" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search menu items..."
              className="min-h-touch border-luxury-gray-light bg-luxury-dark/40 pl-9 text-luxury-light placeholder:text-luxury-light/40"
            />
          </div>
          <Tabs value={category} onValueChange={(v) => setCategory(v as any)}>
            <TabsList className="h-auto w-full flex-wrap justify-start gap-2 bg-transparent p-0">
              <TabsTrigger
                value="All"
                className="min-h-touch rounded-xl border border-luxury-gray-light bg-luxury-dark/30 text-luxury-light data-[state=active]:border-luxury-gold data-[state=active]:bg-luxury-gray/50"
              >
                All ({items.length})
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

        {/* Items list */}
        <div className="mt-4 space-y-2">
          {filtered.length === 0 && (
            <div className="rounded-2xl border border-luxury-gray-light bg-luxury-gray/40 p-8 text-center text-sm text-luxury-light/50">
              No items found.
            </div>
          )}
          {filtered.map((item) => (
            <Card
              key={item.id}
              className={`border transition-all ${
                item.available
                  ? 'border-luxury-gray-light bg-luxury-gray/40 hover:border-luxury-gold'
                  : 'border-red-500/20 bg-red-500/5 opacity-70'
              }`}
            >
              <div className="flex items-center gap-3 p-3">
                {/* Image */}
                <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-luxury-gray-light bg-black/20">
                  {item.imageUrl ? (
                    <Image src={item.imageUrl} alt={item.name} fill className="object-cover" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-lg">
                      🍽️
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-emerald-400">●</span>
                    <span className="truncate text-sm font-semibold">{item.name}</span>
                    {!item.available && (
                      <span className="rounded-full bg-red-500/20 px-2 py-0.5 text-[10px] font-semibold text-red-400">
                        UNAVAILABLE
                      </span>
                    )}
                    {saving === item.id && (
                      <span className="rounded-full bg-luxury-gold/20 px-2 py-0.5 text-[10px] font-semibold text-luxury-gold">
                        Saving...
                      </span>
                    )}
                    {saved === item.id && saving !== item.id && (
                      <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-400">
                        ✓ Saved to website
                      </span>
                    )}
                  </div>
                  <div className="mt-0.5 text-xs text-luxury-light/50">{item.category}</div>
                </div>

                {/* Price edit */}
                <div className="shrink-0">
                  {editingPrice === item.id ? (
                    <div className="flex items-center gap-1">
                      <span className="text-xs text-luxury-light/60">₹</span>
                      <Input
                        value={priceInput}
                        onChange={(e) => setPriceInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') savePrice(item.id);
                          if (e.key === 'Escape') setEditingPrice(null);
                        }}
                        className="h-8 w-20 border-luxury-gold bg-luxury-dark/60 text-center text-sm text-luxury-light"
                        autoFocus
                      />
                      <Button
                        size="sm"
                        className="h-8 bg-luxury-gold px-2 text-xs text-black hover:bg-luxury-gold-light"
                        onClick={() => savePrice(item.id)}
                      >
                        Save
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-8 border-luxury-gray-light px-2 text-xs hover:border-luxury-gold"
                        onClick={() => setEditingPrice(null)}
                      >
                        ✕
                      </Button>
                    </div>
                  ) : (
                    <button
                      onClick={() => startEditPrice(item)}
                      className="rounded-lg border border-luxury-gray-light bg-luxury-dark/30 px-3 py-1.5 text-sm font-semibold text-luxury-gold transition-colors hover:border-luxury-gold"
                      title="Click to edit price"
                    >
                      ₹{item.price}
                      <span className="ml-1 text-[10px] text-luxury-light/40">✏️</span>
                    </button>
                  )}
                </div>

                {/* Available toggle */}
                <div className="flex shrink-0 items-center gap-2">
                  <span className="hidden text-xs text-luxury-light/50 sm:inline">
                    {item.available ? 'Available' : 'Unavailable'}
                  </span>
                  <Switch
                    checked={item.available}
                    onCheckedChange={() => toggleAvailable(item.id)}
                    disabled={saving === item.id}
                    className="data-[state=checked]:bg-emerald-500 data-[state=unchecked]:bg-red-500/50"
                  />
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
