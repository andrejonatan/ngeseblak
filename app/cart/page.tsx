'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Flame, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useCartStore } from '@/lib/cart/store';
import { formatRupiah } from '@/lib/format';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';

export default function CartPage() {
  const lines = useCartStore((s) => s.lines);
  const inc = useCartStore((s) => s.inc);
  const dec = useCartStore((s) => s.dec);
  const remove = useCartStore((s) => s.remove);
  const clear = useCartStore((s) => s.clear);
  const subtotal = useCartStore((s) => s.subtotal());
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="flex min-h-[60dvh] items-center justify-center px-4">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-seblak-orange border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="px-4 pb-16">
      <div className="mx-auto w-full max-w-4xl pt-6">
        <h1 className="font-playfair text-3xl font-bold text-stone-900 dark:text-white sm:text-4xl">
          Keranjang <span className="text-seblak-orange dark:text-seblak-amber">Belanja</span>
        </h1>
        <p className="mt-1.5 text-sm text-stone-600 dark:text-zinc-300">
          Periksa kembali pesanan seblak kamu sebelum lanjut ke pembayaran QRIS.
        </p>

        {lines.length === 0 ? (
          <Card className="mt-6 border border-stone-200 bg-white p-8 text-center shadow-sm dark:border-white/10 dark:bg-zinc-900">
            <ShoppingBag className="mx-auto h-10 w-10 text-stone-300 dark:text-zinc-600" />
            <p className="mt-3 text-sm text-stone-600 dark:text-zinc-300">
              Keranjang kamu masih kosong.
            </p>
            <Link href="/menu" className="mt-4 inline-block">
              <Button className="min-h-touch bg-gradient-to-r from-seblak-red to-seblak-orange font-semibold text-white">
                Jelajahi Menu Seblak
              </Button>
            </Link>
          </Card>
        ) : (
          <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_320px]">
            <div className="space-y-3">
              {lines.map((line) => (
                <Card
                  key={line.itemId}
                  className="border border-stone-200 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-zinc-900"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="font-semibold text-stone-900 dark:text-white">
                        {line.name}
                      </div>
                      <div className="mt-1 flex items-center gap-2 text-xs">
                        <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2 py-0.5 font-medium text-seblak-red dark:bg-seblak-red/20 dark:text-seblak-warm">
                          <Flame className="h-3 w-3" />
                          Level {line.spicyLevel ?? 0}
                        </span>
                        <span className="text-stone-500 dark:text-zinc-400">
                          {formatRupiah(line.unitPrice)} / porsi
                        </span>
                      </div>
                      {line.selectedToppings && line.selectedToppings.length > 0 && (
                        <p className="mt-2 text-xs text-stone-600 dark:text-zinc-300">
                          Topping: {line.selectedToppings.map((t) => t.name).join(', ')}
                        </p>
                      )}
                      {line.notes && (
                        <p className="mt-1 text-xs italic text-stone-500 dark:text-zinc-400">
                          Catatan: &ldquo;{line.notes}&rdquo;
                        </p>
                      )}
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => remove(line.itemId)}
                      className="text-stone-400 hover:bg-red-50 hover:text-red-600 dark:text-zinc-400 dark:hover:bg-red-500/10 dark:hover:text-red-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={() => dec(line.itemId)}
                        className="h-8 w-8 border-stone-200 bg-stone-50 text-stone-700 hover:border-seblak-orange dark:border-white/10 dark:bg-zinc-950 dark:text-zinc-100"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </Button>
                      <span className="w-8 text-center text-sm font-medium text-stone-900 dark:text-white">
                        {line.qty}
                      </span>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={() => inc(line.itemId)}
                        className="h-8 w-8 border-stone-200 bg-stone-50 text-stone-700 hover:border-seblak-orange dark:border-white/10 dark:bg-zinc-950 dark:text-zinc-100"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                    <div className="font-bold text-seblak-orange dark:text-seblak-amber">
                      {formatRupiah(line.unitPrice * line.qty)}
                    </div>
                  </div>
                </Card>
              ))}

              <Button
                type="button"
                variant="outline"
                onClick={clear}
                className="min-h-touch w-full border-stone-200 bg-white text-stone-600 hover:border-red-300 hover:bg-red-50 hover:text-red-600 dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-red-500/50 dark:hover:text-red-400"
              >
                Kosongkan Keranjang
              </Button>
            </div>

            <Card className="h-fit border border-stone-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-zinc-900">
              <div className="font-playfair text-lg font-semibold text-stone-900 dark:text-white">
                Ringkasan Biaya
              </div>
              <Separator className="my-4 bg-stone-200 dark:bg-white/10" />
              <div className="flex items-center justify-between text-base font-bold">
                <span className="text-stone-900 dark:text-white">Total</span>
                <span className="text-seblak-orange dark:text-seblak-amber">{formatRupiah(subtotal)}</span>
              </div>
              <Link href="/checkout" className="mt-5 block">
                <Button className="min-h-touch w-full bg-gradient-to-r from-seblak-red to-seblak-orange font-semibold text-white hover:opacity-90">
                  Lanjut ke Checkout QRIS
                </Button>
              </Link>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
