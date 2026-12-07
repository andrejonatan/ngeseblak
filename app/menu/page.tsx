'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import {
  AlertCircle,
  Flame,
  Loader2,
  Minus,
  Plus,
  RefreshCw,
  ShoppingBag,
  Soup,
  Sparkles,
} from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import { useCartStore, type SeblakTopping } from '@/lib/cart/store';
import { formatRupiah, SPICY_LABELS } from '@/lib/format';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { CartDrawer } from '@/components/app/cart-drawer';

type MenuRow = {
  id: string;
  name: string;
  description: string | null;
  price: number;
  image_url: string | null;
  is_available: boolean;
};

function getLocalMenuImage(name: string): string | null {
  const n = name.toLowerCase();
  if (n.includes('original')) return '/card-seblak-original.png';
  if (n.includes('mie')) return '/card-seblak-mie.png';
  if (n.includes('ceker')) return '/card-seblak-ceker.png';
  if (n.includes('komplit')) return '/card-seblak-komplit.png';
  return null;
}

export default function MenuPage() {
  const [menus, setMenus] = useState<MenuRow[]>([]);
  const [toppings, setToppings] = useState<SeblakTopping[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const [selectedMenu, setSelectedMenu] = useState<MenuRow | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  const totalItems = useCartStore((s) => s.totalItems());
  const cartSubtotal = useCartStore((s) => s.subtotal());

  async function loadCatalog() {
    setLoading(true);
    setFetchError(null);
    try {
      const [menusRes, toppingsRes] = await Promise.all([
        supabase
          .from('menus')
          .select('id, name, description, price, image_url, is_available')
          .eq('is_available', true)
          .order('price', { ascending: true }),
        supabase
          .from('toppings')
          .select('id, name, price, ingredient_id, is_available')
          .eq('is_available', true)
          .order('price', { ascending: true }),
      ]);

      if (menusRes.error) {
        throw new Error(`Supabase menus error: ${menusRes.error.message}`);
      }
      if (toppingsRes.error) {
        throw new Error(`Supabase toppings error: ${toppingsRes.error.message}`);
      }

      setMenus(menusRes.data ?? []);
      setToppings(
        (toppingsRes.data ?? []).map((t) => ({
          id: t.id,
          name: t.name,
          price: Number(t.price),
          ingredient_id: t.ingredient_id ?? null,
        }))
      );
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Gagal memuat daftar menu dari Supabase.';
      setFetchError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    setMounted(true);
    loadCatalog();
  }, []);

  function openCustomize(menu: MenuRow) {
    setSelectedMenu(menu);
    setDialogOpen(true);
  }

  return (
    <div className="px-6 pb-28">
      <div className="mx-auto w-full max-w-5xl">
        {/* Hero Header */}
        <div className="pt-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-orange-50 px-3 py-1 text-xs font-medium text-seblak-orange dark:border-seblak-orange/40 dark:bg-seblak-orange/15 dark:text-seblak-warm">
            <Flame className="h-3.5 w-3.5" />
            Warung Seblak Ibu Mimin Aminah
          </div>
          <h1 className="mt-3 font-playfair text-3xl font-bold text-stone-900 dark:text-white sm:text-4xl">
            Menu Paket <span className="text-seblak-orange dark:text-seblak-amber">Seblak</span>
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-stone-600 dark:text-zinc-300">
            Pilih paket seblak favoritmu, tentukan level kepedasan 0–5, dan
            tambahkan topping sesuai selera — langsung pesan tanpa perlu login.
          </p>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="mt-8 space-y-4">
            <div className="flex items-center gap-2 text-sm text-stone-600 dark:text-zinc-300">
              <Loader2 className="h-4 w-4 animate-spin text-seblak-orange dark:text-seblak-amber" />
              Memuat menu seblak dari Supabase...
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              {Array.from({ length: 4 }).map((_, idx) => (
                <Card
                  key={idx}
                  className="overflow-hidden border border-stone-200 bg-white dark:border-white/10 dark:bg-zinc-900"
                >
                  <div className="h-48 animate-pulse bg-stone-200/70 dark:bg-zinc-800" />
                  <div className="space-y-3 p-5">
                    <div className="h-5 w-2/3 animate-pulse rounded bg-stone-200 dark:bg-zinc-800" />
                    <div className="h-4 w-full animate-pulse rounded bg-stone-100 dark:bg-zinc-800/70" />
                    <div className="h-10 w-full animate-pulse rounded-xl bg-stone-200/70 dark:bg-zinc-800" />
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Error State */}
        {!loading && fetchError && (
          <Card className="mt-8 border border-red-200 bg-red-50 p-6 text-center dark:border-red-500/40 dark:bg-red-500/10">
            <AlertCircle className="mx-auto h-10 w-10 text-red-500 dark:text-red-400" />
            <h2 className="mt-3 text-base font-semibold text-red-800 dark:text-red-300">
              Gagal Mengambil Data Menu
            </h2>
            <p className="mt-1 text-sm text-red-700 dark:text-red-200/80">{fetchError}</p>
            <Button
              type="button"
              onClick={loadCatalog}
              className="mt-4 min-h-touch bg-gradient-to-r from-seblak-red to-seblak-orange text-white"
            >
              <RefreshCw className="mr-2 h-4 w-4" />
              Coba Lagi
            </Button>
          </Card>
        )}

        {/* Empty State */}
        {!loading && !fetchError && menus.length === 0 && (
          <Card className="mt-8 border border-orange-200 bg-white p-8 text-center shadow-sm dark:border-seblak-orange/30 dark:bg-zinc-900">
            <Soup className="mx-auto h-10 w-10 text-seblak-orange dark:text-seblak-amber" />
            <h2 className="mt-3 font-playfair text-xl font-semibold text-stone-900 dark:text-white">
              Data Menu Seblak Belum Tersedia
            </h2>
            <p className="mx-auto mt-2 max-w-lg text-sm text-stone-600 dark:text-zinc-300">
              Query ke tabel <code className="font-semibold text-seblak-orange dark:text-seblak-amber">menus</code>{' '}
              berhasil, tetapi belum ada baris dengan{' '}
              <code className="font-semibold text-seblak-orange dark:text-seblak-amber">is_available = true</code>{' '}
              (atau policy RLS SELECT belum mengizinkan akses). Pastikan tabel{' '}
              <code className="font-semibold text-seblak-orange dark:text-seblak-amber">menus</code> dan{' '}
              <code className="font-semibold text-seblak-orange dark:text-seblak-amber">toppings</code> di Supabase
              sudah diisi data seed.
            </p>
            <Button
              type="button"
              onClick={loadCatalog}
              variant="outline"
              className="mt-5 min-h-touch border-stone-200 bg-stone-50 text-stone-800 hover:border-seblak-orange dark:border-white/10 dark:bg-zinc-950 dark:text-white"
            >
              <RefreshCw className="mr-2 h-4 w-4" />
              Muat Ulang Menu
            </Button>
          </Card>
        )}

        {/* Menu Grid */}
        {!loading && !fetchError && menus.length > 0 && (
          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            {menus.map((menu) => {
              const cardImg = menu.image_url || getLocalMenuImage(menu.name);
              return (
                <Card
                  key={menu.id}
                  className="group flex h-full flex-col overflow-hidden border border-stone-200 bg-white shadow-sm transition hover:border-seblak-orange hover:shadow-md dark:border-white/10 dark:bg-zinc-900"
                >
                  <div className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden bg-gradient-to-br from-orange-50 via-amber-50/40 to-stone-100 p-2 dark:from-seblak-red/20 dark:via-seblak-orange/10 dark:to-zinc-950">
                    {cardImg ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={cardImg}
                        alt={menu.name}
                        className="h-full w-full object-contain transition duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center">
                        <Soup className="h-14 w-14 text-seblak-orange/40 dark:text-seblak-amber/50" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
                    <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-2">
                      <div>
                        <span className="inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-medium text-seblak-orange backdrop-blur dark:bg-zinc-900/90 dark:text-seblak-warm">
                          <Sparkles className="h-3 w-3" />
                          Level 0–5
                        </span>
                        <h2 className="mt-1 font-playfair text-xl font-bold text-white">
                          {menu.name}
                        </h2>
                      </div>
                      <div className="shrink-0 rounded-xl bg-white/95 px-3 py-1.5 text-sm font-bold text-seblak-red shadow-sm backdrop-blur dark:bg-zinc-900/95 dark:text-seblak-amber">
                        {formatRupiah(menu.price)}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col justify-between gap-3 bg-white p-4 dark:bg-zinc-900">
                    <p className="text-sm leading-relaxed text-stone-600 dark:text-zinc-300">
                      {menu.description ||
                        'Seblak kuah rempah kencur autentik dengan isian lengkap yang dimasak hangat.'}
                    </p>

                    <Button
                      type="button"
                      onClick={() => openCustomize(menu)}
                      className="min-h-touch w-full bg-gradient-to-r from-seblak-red to-seblak-orange font-semibold text-white shadow-sm shadow-seblak-orange/20 hover:opacity-90"
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      Pesan
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Sticky Bottom Cart Bar */}
      {mounted && totalItems > 0 && (
        <div className="fixed bottom-4 left-4 right-4 z-40 mx-auto max-w-2xl">
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-orange-300 bg-white/95 p-3 shadow-2xl shadow-stone-900/15 backdrop-blur-md dark:border-seblak-orange/50 dark:bg-zinc-900/95 dark:shadow-black/70">
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="flex min-w-0 flex-1 items-center gap-3 text-left"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-seblak-red to-seblak-orange text-white">
                <ShoppingBag className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <div className="text-xs text-stone-500 dark:text-zinc-400">
                  {totalItems} porsi di keranjang · Tap untuk ubah
                </div>
                <div className="truncate text-base font-bold text-seblak-orange dark:text-seblak-amber">
                  {formatRupiah(cartSubtotal)}
                </div>
              </div>
            </button>

            <div className="flex shrink-0 items-center gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setCartOpen(true)}
                className="min-h-touch border-stone-200 bg-stone-50 text-xs text-stone-800 hover:border-seblak-orange dark:border-white/10 dark:bg-zinc-950 dark:text-zinc-100"
              >
                Lihat
              </Button>
              <Link href="/checkout">
                <Button className="min-h-touch bg-gradient-to-r from-seblak-red to-seblak-orange px-4 text-sm font-semibold text-white hover:opacity-90">
                  Checkout
                </Button>
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Customization Modal */}
      <CustomizeDialog
        menu={selectedMenu}
        toppings={toppings}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
      />

      {/* Cart Drawer */}
      <CartDrawer open={cartOpen} onOpenChange={setCartOpen} />
    </div>
  );
}

function CustomizeDialog({
  menu,
  toppings,
  open,
  onOpenChange,
}: {
  menu: MenuRow | null;
  toppings: SeblakTopping[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const addSeblakItem = useCartStore((s) => s.addSeblakItem);
  const [spicyLevel, setSpicyLevel] = useState<number>(2);
  const [selectedToppingIds, setSelectedToppingIds] = useState<string[]>([]);
  const [notes, setNotes] = useState('');
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (open) {
      setSpicyLevel(2);
      setSelectedToppingIds([]);
      setNotes('');
      setQuantity(1);
    }
  }, [open, menu?.id]);

  const selectedToppings = useMemo(
    () => toppings.filter((t) => selectedToppingIds.includes(t.id)),
    [toppings, selectedToppingIds]
  );

  const toppingsUnitTotal = useMemo(
    () => selectedToppings.reduce((sum, t) => sum + t.price, 0),
    [selectedToppings]
  );

  const unitPrice = (menu?.price ?? 0) + toppingsUnitTotal;
  const subtotal = unitPrice * quantity;

  function toggleTopping(id: string) {
    setSelectedToppingIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function handleAddToCart() {
    if (!menu) return;

    addSeblakItem({
      menuId: menu.id,
      name: menu.name,
      basePrice: Number(menu.price),
      imageUrl: menu.image_url,
      spicyLevel,
      selectedToppings,
      notes,
      quantity,
    });
    toast.success(`${menu.name} (${quantity}x) ditambahkan ke keranjang!`);
    onOpenChange(false);
  }

  if (!menu) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto border-stone-200 bg-white text-stone-900 dark:border-white/10 dark:bg-zinc-900 dark:text-white sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-playfair text-2xl text-stone-900 dark:text-white">
            {menu.name}
          </DialogTitle>
          <DialogDescription className="text-stone-600 dark:text-zinc-300">
            Harga dasar {formatRupiah(menu.price)} · Sesuaikan level pedas dan
            topping pilihanmu.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5 pt-2">
          {/* Level Kepedasan 0-5 */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <Label className="text-sm font-semibold text-stone-900 dark:text-white">
                Level Kepedasan
              </Label>
              <span className="text-xs font-semibold text-seblak-orange dark:text-seblak-amber">
                Level {spicyLevel} · {SPICY_LABELS[spicyLevel]}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
              {[0, 1, 2, 3, 4, 5].map((lvl) => {
                const active = spicyLevel === lvl;
                return (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setSpicyLevel(lvl)}
                    className={cn(
                      'flex min-h-touch flex-col items-center justify-center rounded-xl border px-2 py-2 text-xs transition',
                      active
                        ? 'border-seblak-orange bg-orange-50 font-semibold text-seblak-red dark:bg-gradient-to-br dark:from-seblak-red/25 dark:to-seblak-orange/25 dark:text-seblak-warm'
                        : 'border-stone-200 bg-stone-50 text-stone-700 hover:border-seblak-orange/60 dark:border-white/10 dark:bg-white/5 dark:text-zinc-300'
                    )}
                  >
                    <span className="text-sm font-bold">{lvl}</span>
                    <span className="mt-0.5 text-[10px] leading-tight opacity-80">
                      {lvl === 0
                        ? 'Ori'
                        : lvl <= 2
                        ? 'Sedang'
                        : lvl <= 4
                        ? 'Pedas'
                        : 'Super'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <Separator className="bg-stone-200 dark:bg-white/10" />

          {/* Topping Tambahan */}
          <div className="space-y-2.5">
            <Label className="text-sm font-semibold text-stone-900 dark:text-white">
              Topping Tambahan{' '}
              <span className="text-xs font-normal text-stone-500 dark:text-zinc-400">
                (Opsional)
              </span>
            </Label>
            {toppings.length === 0 ? (
              <p className="text-xs text-stone-500 dark:text-zinc-400">
                Belum ada topping tersedia saat ini.
              </p>
            ) : (
              <div className="grid max-h-56 grid-cols-2 gap-2 overflow-y-auto pr-1">
                {toppings.map((topping) => {
                  const checked = selectedToppingIds.includes(topping.id);
                  return (
                    <label
                      key={topping.id}
                      className={cn(
                        'flex min-h-touch cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 py-2 transition',
                        checked
                          ? 'border-seblak-orange bg-orange-50 dark:bg-seblak-orange/15'
                          : 'border-stone-200 bg-stone-50 hover:border-seblak-orange/50 dark:border-white/10 dark:bg-white/5'
                      )}
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <Checkbox
                          checked={checked}
                          onCheckedChange={() => toggleTopping(topping.id)}
                          className="shrink-0 border-seblak-orange data-[state=checked]:bg-seblak-orange data-[state=checked]:text-white"
                        />
                        <span className="truncate text-xs font-medium text-stone-800 dark:text-white sm:text-sm">
                          {topping.name}
                        </span>
                      </div>
                      <span className="shrink-0 text-xs font-semibold text-seblak-orange dark:text-seblak-amber">
                        +{formatRupiah(topping.price)}
                      </span>
                    </label>
                  );
                })}
              </div>
            )}
          </div>

          <Separator className="bg-stone-200 dark:bg-white/10" />

          {/* Catatan Khusus */}
          <div className="space-y-2">
            <Label
              htmlFor="notes"
              className="text-sm font-semibold text-stone-900 dark:text-white"
            >
              Catatan Khusus{' '}
              <span className="text-xs font-normal text-stone-500 dark:text-zinc-400">
                (Opsional)
              </span>
            </Label>
            <Textarea
              id="notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Contoh: kuah banyak, tanpa daun bawang..."
              className="border-stone-200 bg-stone-50 text-sm text-stone-900 placeholder:text-stone-400 focus-visible:ring-seblak-orange dark:border-white/10 dark:bg-zinc-950 dark:text-white dark:placeholder:text-zinc-500"
            />
          </div>

          {/* Quantity & Subtotal */}
          <div className="flex items-center justify-between rounded-2xl border border-stone-200 bg-stone-50 p-3.5 dark:border-white/10 dark:bg-white/5">
            <div>
              <div className="text-xs text-stone-500 dark:text-zinc-400">Jumlah Porsi</div>
              <div className="mt-1 flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="h-9 w-9 border-stone-200 bg-white text-stone-700 hover:border-seblak-orange dark:border-white/10 dark:bg-zinc-950 dark:text-white"
                  aria-label="Kurangi porsi"
                >
                  <Minus className="h-4 w-4" />
                </Button>
                <span className="w-8 text-center text-base font-bold text-stone-900 dark:text-white">
                  {quantity}
                </span>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={() => setQuantity((q) => Math.min(99, q + 1))}
                  className="h-9 w-9 border-stone-200 bg-white text-stone-700 hover:border-seblak-orange dark:border-white/10 dark:bg-zinc-950 dark:text-white"
                  aria-label="Tambah porsi"
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="text-right">
              <div className="text-xs text-stone-500 dark:text-zinc-400">Subtotal</div>
              <div className="text-xl font-bold text-seblak-orange dark:text-seblak-amber">
                {formatRupiah(subtotal)}
              </div>
            </div>
          </div>

          <Button
            type="button"
            onClick={handleAddToCart}
            className="min-h-touch w-full bg-gradient-to-r from-seblak-red to-seblak-orange text-base font-semibold text-white hover:opacity-90"
          >
            {`Tambah ke Keranjang · ${formatRupiah(subtotal)}`}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
