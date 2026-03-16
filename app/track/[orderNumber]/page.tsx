'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ProgressBar } from '@/components/app/progress-bar';

const steps = ['Pending', 'Confirmed', 'Preparing', 'Ready', 'Out for Delivery', 'Delivered'] as const;

type TrackRes = {
  orderNumber: string;
  status: (typeof steps)[number] | 'Cancelled';
  updatedAt: string;
};

export default function TrackOrderPage({ params }: { params: { orderNumber: string } }) {
  const orderNumber = params.orderNumber;
  const [data, setData] = useState<TrackRes | null>(null);
  const [error, setError] = useState<string | null>(null);

  const progress = useMemo(() => {
    if (!data) return 10;
    const idx = steps.indexOf(data.status as any);
    if (idx < 0) return 0;
    return Math.round(((idx + 1) / steps.length) * 100);
  }, [data]);

  useEffect(() => {
    let alive = true;

    async function poll() {
      try {
        const res = await fetch(`/api/orders/track/${encodeURIComponent(orderNumber)}`, {
          cache: 'no-store',
        });
        if (!res.ok) throw new Error('Failed to fetch status');
        const json = (await res.json()) as TrackRes;
        if (alive) {
          setData(json);
          setError(null);
        }
      } catch (e: any) {
        if (alive) setError(e?.message || 'Could not fetch status');
      }
    }

    poll();
    const t = setInterval(poll, 15000);
    return () => {
      alive = false;
      clearInterval(t);
    };
  }, [orderNumber]);

  return (
    <div className="px-4 pb-16">
      <div className="mx-auto w-full max-w-3xl pt-10">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
          <h1 className="text-3xl sm:text-4xl">Track order</h1>
          <p className="mt-2 text-sm text-luxury-light/75">
            Live updates every 15 seconds.
          </p>
        </motion.div>

        <Card className="mt-6 border border-luxury-gray-light bg-luxury-gray/40 p-6">
          <div className="text-sm text-luxury-light/75">Order number</div>
          <div className="mt-1 text-lg font-semibold text-luxury-gold">{orderNumber}</div>

          <div className="mt-6">
            <div className="flex items-center justify-between text-sm">
              <span className="text-luxury-light/80">Status</span>
              <span className="font-medium">
                {data?.status ?? (error ? 'Unavailable' : 'Loading…')}
              </span>
            </div>
            <ProgressBar value={progress} className="mt-3" />
            <div className="mt-3 text-xs text-luxury-light/60">
              {data?.updatedAt ? `Last updated: ${new Date(data.updatedAt).toLocaleTimeString()}` : '—'}
            </div>
          </div>

          {error && (
            <div className="mt-4 rounded-2xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-100">
              {error}
            </div>
          )}

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link href="/order" className="w-full sm:w-auto">
              <Button className="min-h-touch w-full bg-luxury-gold text-black hover:bg-luxury-gold-light">
                Order again
              </Button>
            </Link>
            <Link href="/contact" className="w-full sm:w-auto">
              <Button
                variant="outline"
                className="min-h-touch w-full border-luxury-gray-light bg-luxury-dark/30 hover:border-luxury-gold"
              >
                Need help?
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}

