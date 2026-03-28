'use client';

import type { Metadata } from 'next';
import { supabase } from '@/lib/supabase/client';
import { GuestGuard } from '@/components/app/guest-guard';
import Link from 'next/link';
import Script from 'next/script';
import { useMemo, useState, useEffect } from 'react';
import { useUserInfo } from '@/lib/hooks/use-user-info';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useCartStore } from '@/lib/cart/store';



declare global {
  interface Window {
    Razorpay?: any;
  }
}

function formatInr(v: number) {
  return `₹${v.toFixed(0)}`;
}

const AddressSchema = z.object({
  name: z.string().min(2),
  phone: z.string().min(10),
  line1: z.string().min(3),
  line2: z.string().optional(),
  city: z.string().min(2),
  pincode: z.string().min(5),
});

export default function CheckoutPage() {
  const router = useRouter();
  const lines = useCartStore((s) => s.lines);
  const subtotal = useCartStore((s) => s.subtotal());
  const discountInr = useCartStore((s) => s.discountInr);
  const couponCode = useCartStore((s) => s.couponCode);
  const clear = useCartStore((s) => s.clear);

  const [orderType, setOrderType] = useState<'delivery' | 'takeaway' | 'dine-in'>('delivery');
  const [form, setForm] = useState({
    name: '',
    phone: '',
    line1: '',
    line2: '',
    city: '',
    pincode: '',
    tablePreference: '',
  });
  const { userInfo } = useUserInfo();

  // Auto-fill form from saved user info
  useEffect(() => {
    if (userInfo.phone || userInfo.name) {
      setForm(prev => ({
        ...prev,
        name: prev.name || userInfo.name || '',
        phone: prev.phone || userInfo.phone || '',
        line1: prev.line1 || userInfo.address1 || '',
        line2: prev.line2 || userInfo.address2 || '',
        city: prev.city || userInfo.city || '',
        pincode: prev.pincode || userInfo.pincode || '',
      }));
    }
  }, [userInfo]);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const deliveryFee = useMemo(() => {
    if (orderType !== 'delivery') return 0;
    if (subtotal === 0) return 0;
    return subtotal < 500 ? 100 : 0;
  }, [orderType, subtotal]);
  const total = Math.max(0, subtotal - discountInr + deliveryFee);

  async function saveOrder(orderNumber: string) {
    try {
      const { error } = await supabase.from('orders').insert({
        order_number: orderNumber,
        status: 'pending',
        items: lines.map(l => ({ id: l.itemId, name: l.name, qty: l.qty, price: l.unitPrice })),
        pricing: { subtotal, deliveryFee, discount: discountInr, total },
        delivery_info: {
          type: orderType,
          name: form.name,
          phone: form.phone,
          address: orderType === 'delivery' ? [form.line1, form.line2, form.city, form.pincode].filter(Boolean).join(', ') : '',
        },
        payment_info: { method: 'razorpay', status: 'paid', amount: total },
        special_instructions: '',
      });
      if (error) console.error('Save order error:', error);

      // Increment coupon used_count if coupon was applied
      if (couponCode) {
        await supabase
          .from('coupons')
          .rpc('increment_used_count', { coupon_code: couponCode })
          .then(async () => {
            // Check if usage limit reached and deactivate
            const { data: c } = await supabase
              .from('coupons')
              .select('used_count, usage_limit')
              .eq('code', couponCode)
              .single();
            if (c && c.usage_limit && c.used_count >= c.usage_limit) {
              await supabase.from('coupons').update({ is_active: false }).eq('code', couponCode);
            }
          });
      }
    } catch(err) { console.error('Save order error:', err); }
  }

  async function pay() {
    setError(null);
    if (lines.length === 0) {
      setError('Your cart is empty.');
      return;
    }
    if (orderType === 'delivery') {
      const parsed = AddressSchema.safeParse(form);
      if (!parsed.success) {
        setError('Please fill in a valid delivery address and phone number.');
        return;
      }
    }

    setBusy(true);
    try {
      const receipt = `blossom_${Date.now()}`;
      const orderRes = await fetch('/api/razorpay/order', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ amountInr: total, receipt }),
      });
      if (!orderRes.ok) throw new Error('Could not create payment order.');
      const order = await orderRes.json();

      const orderNumber = `BC${new Date().toISOString().slice(2, 10).replaceAll('-', '')}${String(
        Math.floor(Math.random() * 9000) + 1000
      )}`;

      const key =
        process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ||
        (typeof order?.key === 'string' ? order.key : '');

      // If Razorpay script or keys aren't configured, complete in mock mode.
      if (!window.Razorpay || !key || order.mode === 'mock') {
        await saveOrder(orderNumber);
        await fetch('/api/notifications/whatsapp/order-placed', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ orderNumber, totalInr: total }),
        }).catch(() => {});
        clear();
        router.push(`/confirmation?orderNumber=${encodeURIComponent(orderNumber)}&orderType=${orderType}`);
        return;
      }

      const rzp = new window.Razorpay({
        key,
        amount: order.amount,
        currency: order.currency || 'INR',
        name: 'Blossom Cafe',
        description: 'Order payment',
        order_id: order.orderId,
        prefill: { name: form.name, contact: form.phone },
        theme: { color: '#D4AF37' },
        handler: async () => {
          await saveOrder(orderNumber);
          await fetch('/api/notifications/whatsapp/order-placed', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ orderNumber, totalInr: total }),
          }).catch(() => {});
          clear();
          router.push(`/confirmation?orderNumber=${encodeURIComponent(orderNumber)}&orderType=${orderType}`);
        },
      });
      rzp.open();
    } catch (e: any) {
      setError(e?.message || 'Payment failed. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="px-4 pb-16">
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="afterInteractive" />
      <div className="mx-auto w-full max-w-5xl pt-6">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
          <h1 className="text-3xl sm:text-4xl">Checkout</h1>
          <p className="mt-2 text-sm text-luxury-light/75">
            Enter details and pay securely with Razorpay.
          </p>
        </motion.div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]">
          <div className="space-y-3">
            <Card className="border border-luxury-gray-light bg-luxury-gray/40 p-4">
              <div className="text-sm font-semibold">Order type</div>
              <Tabs value={orderType} onValueChange={(v) => setOrderType(v as any)} className="mt-3">
                <TabsList className="grid w-full grid-cols-3 bg-transparent p-0">
                  <TabsTrigger className="min-h-touch rounded-xl border border-luxury-gray-light bg-luxury-dark/30 text-luxury-light data-[state=active]:border-luxury-gold data-[state=active]:bg-luxury-gray/50" value="delivery">
                    Delivery
                  </TabsTrigger>
                  <TabsTrigger className="min-h-touch rounded-xl border border-luxury-gray-light bg-luxury-dark/30 text-luxury-light data-[state=active]:border-luxury-gold data-[state=active]:bg-luxury-gray/50" value="takeaway">
                    Takeaway
                  </TabsTrigger>
                  <TabsTrigger className="min-h-touch rounded-xl border border-luxury-gray-light bg-luxury-dark/30 text-luxury-light data-[state=active]:border-luxury-gold data-[state=active]:bg-luxury-gray/50" value="dine-in">
                    Dine-in
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            </Card>

            {orderType === 'delivery' ? (
              <Card className="border border-luxury-gray-light bg-luxury-gray/40 p-4">
                <div className="text-sm font-semibold">Delivery address</div>
                <div className="mt-4 grid gap-3">
                  <div className="grid gap-2">
                    <Label>Name</Label>
                    <Input className="min-h-touch border-luxury-gray-light bg-luxury-dark/40 text-luxury-light" value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} />
                  </div>
                  <div className="grid gap-2">
                    <Label>Phone</Label>
                    <Input className="min-h-touch border-luxury-gray-light bg-luxury-dark/40 text-luxury-light" value={form.phone} onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))} />
                  </div>
                  <div className="grid gap-2">
                    <Label>Address line 1</Label>
                    <Input className="min-h-touch border-luxury-gray-light bg-luxury-dark/40 text-luxury-light" value={form.line1} onChange={(e) => setForm((p) => ({ ...p, line1: e.target.value }))} />
                  </div>
                  <div className="grid gap-2">
                    <Label>Address line 2 (optional)</Label>
                    <Input className="min-h-touch border-luxury-gray-light bg-luxury-dark/40 text-luxury-light" value={form.line2} onChange={(e) => setForm((p) => ({ ...p, line2: e.target.value }))} />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="grid gap-2">
                      <Label>City</Label>
                      <Input className="min-h-touch border-luxury-gray-light bg-luxury-dark/40 text-luxury-light" value={form.city} onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))} />
                    </div>
                    <div className="grid gap-2">
                      <Label>Pincode</Label>
                      <Input className="min-h-touch border-luxury-gray-light bg-luxury-dark/40 text-luxury-light" value={form.pincode} onChange={(e) => setForm((p) => ({ ...p, pincode: e.target.value }))} />
                    </div>
                  </div>
                </div>
              </Card>
            ) : orderType === 'takeaway' ? (
              <Card className="border border-luxury-gray-light bg-luxury-gray/40 p-4">
                <div className="text-sm font-semibold">Takeaway details</div>
                <div className="mt-4 grid gap-3">
                  <div className="grid gap-2">
                    <Label>Name</Label>
                    <Input
                      className="min-h-touch border-luxury-gray-light bg-luxury-dark/40 text-luxury-light"
                      value={form.name}
                      onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label>Phone</Label>
                    <Input
                      className="min-h-touch border-luxury-gray-light bg-luxury-dark/40 text-luxury-light"
                      value={form.phone}
                      onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                    />
                  </div>
                </div>
              </Card>
            ) : (
              <Card className="border border-luxury-gray-light bg-luxury-gray/40 p-4">
                <div className="text-sm font-semibold">Dine-in details</div>
                <div className="mt-4 grid gap-3">
                  <div className="grid gap-2">
                    <Label>Name</Label>
                    <Input
                      className="min-h-touch border-luxury-gray-light bg-luxury-dark/40 text-luxury-light"
                      value={form.name}
                      onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label>Phone</Label>
                    <Input
                      className="min-h-touch border-luxury-gray-light bg-luxury-dark/40 text-luxury-light"
                      value={form.phone}
                      onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label>Table preference</Label>
                    <Input
                      placeholder="e.g. Window side, 2-seater"
                      className="min-h-touch border-luxury-gray-light bg-luxury-dark/40 text-luxury-light"
                      value={form.tablePreference}
                      onChange={(e) => setForm((p) => ({ ...p, tablePreference: e.target.value }))}
                    />
                  </div>
                </div>
              </Card>
            )}

            {error && (
              <Card className="border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-100">
                {error}
              </Card>
            )}
          </div>

          <aside className="space-y-3">
            <Card className="border border-luxury-gray-light bg-luxury-gray/40 p-4">
              <div className="text-sm font-semibold">Summary</div>
              <Separator className="my-4 bg-luxury-gray-light" />
              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-luxury-light/80">Subtotal</span>
                  <span>{formatInr(subtotal)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-luxury-light/80">Coupon</span>
                  <span className="text-luxury-light/70">{couponCode ?? '—'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-luxury-light/80">Discount</span>
                  <span className={discountInr > 0 ? 'text-emerald-300' : ''}>-{formatInr(discountInr)}</span>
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

              <Button
                onClick={pay}
                className="mt-4 min-h-touch w-full bg-luxury-gold text-black hover:bg-luxury-gold-light"
                disabled={busy || lines.length === 0}
              >
                {busy ? 'Processing…' : 'Pay with Razorpay'}
              </Button>

              <Link href="/cart" className="block">
                <Button
                  variant="outline"
                  className="mt-3 min-h-touch w-full border-luxury-gray-light bg-luxury-dark/30 hover:border-luxury-gold"
                >
                  Back to cart
                </Button>
              </Link>
            </Card>
          </aside>
        </div>
      </div>
    </div>
  );
}

