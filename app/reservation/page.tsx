'use client';

import Script from 'next/script';
import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { addDays, format } from 'date-fns';
import { Calendar } from '@/components/ui/calendar';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

declare global {
  interface Window {
    Razorpay?: any;
  }
}

const slots = ['12:00 PM', '1:30 PM', '3:00 PM', '7:00 PM', '8:30 PM', '10:00 PM'];

export default function ReservationPage() {
  const router = useRouter();
  const [date, setDate] = useState<Date | undefined>(addDays(new Date(), 1));
  const [slot, setSlot] = useState(slots[3]);
  const [guests, setGuests] = useState(2);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [busy, setBusy] = useState(false);
  const depositInr = 199;

  const receipt = useMemo(() => `res_${Date.now()}`, []);

  const nameValid = name.trim().length >= 2;
  const phoneValid = /^\+?91[-\s]?([6-9]\d{9})$/.test(`+91${phone.replace(/[^0-9]/g, '')}`) && phone.replace(/[^0-9]/g, '').length === 10;
  const canSubmit = !busy && !!date && !!slot && guests >= 1 && nameValid && phoneValid;

  async function payDeposit() {
    setBusy(true);
    try {
      const res = await fetch('/api/razorpay/order', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ amountInr: depositInr, receipt }),
      });
      const order = await res.json();

      if (!window.Razorpay || order.mode === 'mock') {
        router.push('/confirmation?orderNumber=RESERVATION');
        return;
      }

      const key = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || '';
      const rzp = new window.Razorpay({
        key,
        amount: order.amount,
        currency: 'INR',
        name: 'Blossom Cafe',
        description: 'Reservation deposit',
        order_id: order.orderId,
        prefill: { name, contact: phone },
        theme: { color: '#D4AF37' },
        handler: () => router.push('/confirmation?orderNumber=RESERVATION'),
      });
      rzp.open();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="px-4 pb-16">
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="afterInteractive" />
      <div className="mx-auto w-full max-w-5xl pt-6">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
          <h1 className="text-3xl sm:text-4xl">Book a table</h1>
          <p className="mt-2 text-sm text-luxury-light/75">
            Choose date/time, guests, and pay a small deposit to confirm.
          </p>
        </motion.div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[380px_1fr]">
          <Card className="border border-luxury-gray-light bg-luxury-gray/40 p-4">
            <div className="text-sm font-semibold">Pick a date</div>
            <div className="mt-4">
              <Calendar
                mode="single"
                selected={date}
                onSelect={setDate}
                disabled={(d) => d < new Date()}
                className="rounded-2xl border border-luxury-gray-light bg-luxury-dark/30"
              />
            </div>
            <div className="mt-3 text-xs text-luxury-light/70">
              Selected: {date ? format(date, 'PPP') : '—'}
            </div>
          </Card>

          <div className="space-y-3">
            <Card className="border border-luxury-gray-light bg-luxury-gray/40 p-4">
              <div className="text-sm font-semibold">Time slot</div>
              <Tabs value={slot} onValueChange={setSlot} className="mt-3">
                <TabsList className="h-auto w-full flex-wrap justify-start gap-2 bg-transparent p-0">
                  {slots.map((s) => (
                    <TabsTrigger
                      key={s}
                      value={s}
                      className="min-h-touch rounded-xl border border-luxury-gray-light bg-luxury-dark/30 text-luxury-light data-[state=active]:border-luxury-gold data-[state=active]:bg-luxury-gray/50"
                    >
                      {s}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </Tabs>
            </Card>

            <Card className="border border-luxury-gray-light bg-luxury-gray/40 p-4">
              <div className="text-sm font-semibold">Guests</div>
              <div className="mt-3 flex items-center gap-2">
                <Button
                  variant="outline"
                  className="min-h-touch border-luxury-gray-light bg-luxury-dark/30 hover:border-luxury-gold"
                  onClick={() => setGuests((g) => Math.max(1, g - 1))}
                >
                  −
                </Button>
                <div className="w-12 text-center text-lg font-semibold text-luxury-gold">
                  {guests}
                </div>
                <Button
                  variant="outline"
                  className="min-h-touch border-luxury-gray-light bg-luxury-dark/30 hover:border-luxury-gold"
                  onClick={() => setGuests((g) => Math.min(20, g + 1))}
                >
                  +
                </Button>
              </div>
            </Card>

            <Card className="border border-luxury-gray-light bg-luxury-gray/40 p-4">
              <div className="text-sm font-semibold">Contact details</div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label>Name</Label>
                <Input
                  className="min-h-touch border-luxury-gray-light bg-luxury-dark/40 text-luxury-light"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
                {!nameValid && name.trim().length > 0 && (
                  <p className="text-xs text-red-400">Name must be at least 2 characters.</p>
                )}
              </div>
              <div className="grid gap-2">
                <Label>Phone</Label>
                <Input
                  className="min-h-touch border-luxury-gray-light bg-luxury-dark/40 text-luxury-light"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="10-digit Indian mobile"
                />
                {phone.length > 0 && !phoneValid && (
                  <p className="text-xs text-red-400">
                    Enter a valid Indian number starting with 6–9 (10 digits).
                  </p>
                )}
              </div>
            </div>
            <div className="relative mt-4">
              <Button
                className="min-h-touch w-full bg-luxury-gold text-black hover:bg-luxury-gold-light disabled:cursor-not-allowed disabled:bg-luxury-gray/60 disabled:text-luxury-light/60"
                onClick={payDeposit}
                disabled={!canSubmit}
              >
                {busy ? 'Processing…' : `Pay deposit ₹${depositInr}`}
              </Button>
              {!canSubmit && (
                <div className="pointer-events-none absolute inset-x-0 top-full mt-1 text-center text-[11px] text-luxury-light/70">
                  Fill required fields
                </div>
              )}
            </div>
              <div className="mt-2 text-xs text-luxury-light/60">
                Deposit is adjusted in the final bill.
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

