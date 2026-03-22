'use client';

import type { Metadata } from 'next';

import Image from 'next/image';
import Link from 'next/link';
import { useMemo, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { useCartStore } from '@/lib/cart/store';
import { validateCoupon } from '@/lib/coupons';
import { cn } from '@/lib/utils';

export const metadata = {
  title: 'Your Cart | Blossom Cafe',
  description: 'Review your order from Blossom Cafe. Free delivery on orders above ₹500 in Paonta Sahib.',
  openGraph: {
    title: 'Your Cart | Blossom Cafe | Blossom Cafe',
    description: 'Review your order from Blossom Cafe. Free delivery on orders above ₹500 in Paonta Sahib.',
    url: 'https://blossomcafe.in/cart',
    siteName: 'Blossom Cafe',
    locale: 'en_IN',
    type: 'website',
  },
  alternates: {
    canonical: 'https://blossomcafe.in/cart',
  },
};



function formatInr(v: number) {
  return `₹${v.toFixed(0)}`;
}

export default function CartPage() {
  const lines = useCartStore((s) => s.lines);
  const inc = useCartStore((s) => s.inc);
  const dec = useCartStore((s) => s.dec);
  const remove = useCartStore((s) => s.remove);
  const clear = useCartStore((s) => s.clear);
  const subtotal = useCartStore((s) => s.subtotal());
  const couponCode = useCartStore((s) => s.couponCode);
  const discountInr = useCartStore((s) => s.discountInr);
  const setCoupon = useCartStore((s) => s.setCoupon);

  const [code, setCode] = useState('');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (couponCode) setCode(couponCode);
  }, []);

  // Auto-validate coupon when mounted
  useEffect(() => {
    if (mounted && couponCode && subtotal > 0) {
      validateCoupon(couponCode, subtotal).then(res => {
        if (res.ok) setCoupon(res.code, res.discountInr);
      });
    }
  }, [mounted, couponCode, subtotal]);
  const [msg, setMsg] = useState<string | null>(null);

  const [orderType, setOrderType] = useState<'delivery' | 'takeaway' | 'dine-in'>('delivery');

  const deliveryFee = useMemo(() => {
    if (orderType !== 'delivery') return 0;
    if (subtotal === 0) return 0;
    return subtotal < 500 ? 100 : 0;
  }, [orderType, subtotal]);

  const total = Math.max(0, subtotal - discountInr + deliveryFee);

  return (
    <div className="px-4 pb-16">
      <div className="mx-auto w-full max-w-5xl pt-6">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
          <h1 className="text-3xl sm:text-4xl">Cart</h1>
          <p className="mt-2 text-sm text-luxury-light/75">Review items, apply coupons, and checkout.</p>
        </motion.div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]">
          <div className="space-y-3">
            {lines.length === 0 ? (
              <Card className="border border-luxury-gray-light bg-luxury-gray/40 p-6">
                <div className="text-sm text-luxury-light/75">Your cart is empty.</div>
                <Link href="/menu">
                  <Button className="mt-4 min-h-touch bg-luxury-gold text-black hover:bg-luxury-gold-light">
                    Browse menu
                  </Button>
                </Link>
              </Card>
            ) : (
              <>
                {lines.map((l) => (
                  <Card
                    key={l.itemId}
                    className="border border-luxury-gray-light bg-luxury-gray/40 p-4 transition-colors hover:border-luxury-gold"
                  >
                    <div className="flex gap-4">
                      <div className="relative h-16 w-16 overflow-hidden rounded-2xl border border-luxury-gray-light bg-black/20">
                        {l.imageUrl ? <Image src={l.imageUrl} alt={l.name} fill className="object-cover" /> : null}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="truncate text-sm font-semibold">{l.name}</div>
                            <div className="mt-1 text-xs text-luxury-light/70">
                              {formatInr(l.unitPrice)} · {l.dietary === 'veg' ? 'Veg' : 'Non-veg'}
                            </div>
                          </div>
                          <Button
                            variant="ghost"
                            className="min-h-touch text-luxury-light/70 hover:text-luxury-gold"
                            onClick={() => remove(l.itemId)}
                            aria-label={`Remove ${l.name}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>

                        <div className="mt-3 flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2">
                            <Button
                              variant="outline"
                              className="min-h-touch border-luxury-gray-light bg-luxury-dark/30"
                              onClick={() => dec(l.itemId)}
                            >
                              −
                            </Button>
                            <div className="w-10 text-center text-sm">{l.qty}</div>
                            <Button
                              variant="outline"
                              className="min-h-touch border-luxury-gray-light bg-luxury-dark/30"
                              onClick={() => inc(l.itemId)}
                            >
                              +
                            </Button>
                          </div>
                          <div className="text-sm font-medium text-luxury-gold">{formatInr(l.unitPrice * l.qty)}</div>
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}

                <Button
                  variant="outline"
                  className="min-h-touch w-full border-luxury-gray-light bg-luxury-dark/30 hover:border-luxury-gold"
                  onClick={() => clear()}
                >
                  Clear cart
                </Button>
              </>
            )}
          </div>

          <aside className="space-y-3">
            <Card className="border border-luxury-gray-light bg-luxury-gray/40 p-4">
              <div className="text-sm font-semibold">Order type</div>
              <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
                {(['delivery', 'takeaway', 'dine-in'] as const).map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setOrderType(type)}
                    className={cn(
                      'min-h-touch rounded-xl border px-3 py-2 capitalize',
                      orderType === type
                        ? 'border-luxury-gold bg-luxury-gray/60 text-luxury-gold'
                        : 'border-luxury-gray-light bg-luxury-dark/30 text-luxury-light'
                    )}
                  >
                    {type === 'delivery' ? 'Delivery' : type === 'takeaway' ? 'Takeaway' : 'Dine-in'}
                  </button>
                ))}
              </div>
            </Card>

            <Card className="border border-luxury-gray-light bg-luxury-gray/40 p-4">
              <div className="text-sm font-semibold">Coupon</div>
              <div className="mt-3 flex gap-2">
                <Input
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="Enter code (e.g. BLOSSOM100)"
                  className="min-h-touch border-luxury-gray-light bg-luxury-dark/40 text-luxury-light placeholder:text-luxury-light/50"
                />
                <Button
                  className="min-h-touch bg-luxury-gold text-black hover:bg-luxury-gold-light"
                  onClick={async () => {
                    const res = await validateCoupon(code, subtotal);
                    setMsg(res.message);
                    if (res.ok) setCoupon(res.code, res.discountInr);
                    else setCoupon(null, 0);
                  }}
                  disabled={subtotal <= 0}
                >
                  Apply
                </Button>
              </div>
              {msg && <div className="mt-2 text-xs text-luxury-light/70">{msg}</div>}
            </Card>

            <Card className="border border-luxury-gray-light bg-luxury-gray/40 p-4">
              <div className="text-sm font-semibold">Price breakdown</div>
              <Separator className="my-4 bg-luxury-gray-light" />
              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-luxury-light/80">Subtotal</span>
                  <span>{formatInr(subtotal)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-luxury-light/80">Discount</span>
                  <span className={discountInr > 0 ? 'text-emerald-300' : ''}>
                    -{formatInr(discountInr)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-luxury-light/80">
                    Delivery fee {orderType === 'delivery' ? '(10–16 km radius)' : ''}
                  </span>
                  <span>{formatInr(deliveryFee)}</span>
                </div>
                <Separator className="my-2 bg-luxury-gray-light" />
                <div className="flex items-center justify-between text-base font-semibold">
                  <span>Total</span>
                  <span className="text-luxury-gold">{formatInr(total)}</span>
                </div>
              </div>

              <Link href="/checkout">
                <Button
                  className="mt-4 min-h-touch w-full bg-luxury-gold text-black hover:bg-luxury-gold-light"
                  disabled={lines.length === 0}
                >
                  Checkout
                </Button>
              </Link>
              <div className="mt-2 text-xs text-luxury-light/60">
                Free delivery on orders above ₹500. ₹100 charge below ₹500. Delivery radius 10–16 km.
              </div>
            </Card>
          </aside>
        </div>
      </div>
    </div>
  );
}

