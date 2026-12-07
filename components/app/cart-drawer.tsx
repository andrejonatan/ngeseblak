'use client';

import Link from 'next/link';
import { Flame, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Separator } from '@/components/ui/separator';
import { useCartStore } from '@/lib/cart/store';
import { formatRupiah } from '@/lib/format';

export function CartDrawer({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const lines = useCartStore((s) => s.lines);
  const inc = useCartStore((s) => s.inc);
  const dec = useCartStore((s) => s.dec);
  const remove = useCartStore((s) => s.remove);
  const clear = useCartStore((s) => s.clear);
  const subtotal = useCartStore((s) => s.subtotal());

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="flex w-full flex-col border-stone-200 bg-white text-stone-900 dark:border-white/10 dark:bg-zinc-950 dark:text-zinc-100 sm:max-w-md"
      >
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2 font-playfair text-xl text-stone-900 dark:text-white">
            <ShoppingBag className="h-5 w-5 text-seblak-orange dark:text-seblak-amber" />
            Keranjang Pesanan
          </SheetTitle>
          <SheetDescription className="text-stone-600 dark:text-zinc-300">
            Atur jumlah porsi atau hapus item sebelum lanjut ke pembayaran QRIS.
          </SheetDescription>
        </SheetHeader>

        <Separator className="my-3 bg-stone-200 dark:bg-white/10" />

        <div className="flex-1 space-y-3 overflow-y-auto pr-1">
          {lines.length === 0 ? (
            <div className="flex h-48 flex-col items-center justify-center rounded-2xl border border-dashed border-stone-200 bg-stone-50 p-6 text-center dark:border-white/10 dark:bg-zinc-900/60">
              <ShoppingBag className="mb-2 h-8 w-8 text-stone-300 dark:text-zinc-600" />
              <p className="text-sm font-medium text-stone-600 dark:text-zinc-300">
                Keranjang masih kosong.
              </p>
              <p className="mt-1 text-xs text-stone-400 dark:text-zinc-500">
                Pilih paket seblak favoritmu di halaman menu.
              </p>
            </div>
          ) : (
            lines.map((line) => (
              <div
                key={line.itemId}
                className="rounded-2xl border border-stone-200 bg-stone-50 p-3.5 dark:border-white/10 dark:bg-zinc-900"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h4 className="truncate text-sm font-semibold text-stone-900 dark:text-white">
                      {line.name}
                    </h4>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs">
                      <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2 py-0.5 text-[11px] font-medium text-seblak-red dark:bg-seblak-red/20 dark:text-seblak-warm">
                        <Flame className="h-3 w-3" />
                        Level {line.spicyLevel ?? 0}
                      </span>
                      <span className="text-stone-500 dark:text-zinc-400">
                        {formatRupiah(line.unitPrice)} / porsi
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => remove(line.itemId)}
                    className="rounded-lg p-1.5 text-stone-400 transition hover:bg-red-50 hover:text-red-600 dark:text-zinc-400 dark:hover:bg-red-500/10 dark:hover:text-red-400"
                    aria-label={`Hapus ${line.name}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                {line.selectedToppings && line.selectedToppings.length > 0 && (
                  <p className="mt-2 text-xs text-stone-600 dark:text-zinc-300">
                    <span className="text-stone-400 dark:text-zinc-500">Topping:</span>{' '}
                    {line.selectedToppings.map((t) => t.name).join(', ')}
                  </p>
                )}

                {line.notes && (
                  <p className="mt-1 text-xs italic text-stone-500 dark:text-zinc-400">
                    Catatan: &ldquo;{line.notes}&rdquo;
                  </p>
                )}

                <div className="mt-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={() => dec(line.itemId)}
                      className="h-8 w-8 border-stone-200 bg-white text-stone-700 hover:border-seblak-orange dark:border-white/10 dark:bg-zinc-950 dark:text-zinc-100"
                      aria-label="Kurangi jumlah"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </Button>
                    <span className="w-6 text-center text-sm font-medium text-stone-900 dark:text-white">
                      {line.qty}
                    </span>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={() => inc(line.itemId)}
                      className="h-8 w-8 border-stone-200 bg-white text-stone-700 hover:border-seblak-orange dark:border-white/10 dark:bg-zinc-950 dark:text-zinc-100"
                      aria-label="Tambah jumlah"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                  <div className="text-sm font-semibold text-seblak-orange dark:text-seblak-amber">
                    {formatRupiah(line.unitPrice * line.qty)}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {lines.length > 0 && (
          <SheetFooter className="mt-4 flex-col gap-3 border-t border-stone-200 pt-4 dark:border-white/10 sm:flex-col sm:space-x-0">
            <div className="flex w-full items-center justify-between text-base font-semibold">
              <span className="text-stone-700 dark:text-zinc-300">Total Pembayaran</span>
              <span className="text-lg text-seblak-orange dark:text-seblak-amber">
                {formatRupiah(subtotal)}
              </span>
            </div>
            <div className="flex w-full gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={clear}
                className="min-h-touch border-stone-200 bg-white text-stone-600 hover:border-red-300 hover:bg-red-50 hover:text-red-600 dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-red-500/60 dark:hover:text-red-400"
              >
                Kosongkan
              </Button>
              <Link
                href="/checkout"
                onClick={() => onOpenChange(false)}
                className="flex-1"
              >
                <Button className="min-h-touch w-full bg-gradient-to-r from-seblak-red to-seblak-orange font-semibold text-white hover:opacity-90">
                  Checkout QRIS
                </Button>
              </Link>
            </div>
          </SheetFooter>
        )}
      </SheetContent>
    </Sheet>
  );
}
