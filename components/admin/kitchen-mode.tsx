'use client';

import { useEffect, useMemo, useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

type LiveOrder = {
  orderNumber: string;
  status: 'Pending' | 'Confirmed' | 'Preparing' | 'Ready';
  totalInr: number;
  items: number;
  updatedAt: string;
};

export function KitchenMode({ pollMs }: { pollMs: number }) {
  const [orders, setOrders] = useState<LiveOrder[]>([]);
  const [polledAt, setPolledAt] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    async function poll() {
      const res = await fetch('/api/admin/orders/live', { cache: 'no-store' });
      const json = await res.json();
      if (!alive) return;
      setOrders(json.orders || []);
      setPolledAt(json.polledAt || null);
    }
    poll();
    const t = setInterval(poll, pollMs);
    return () => {
      alive = false;
      clearInterval(t);
    };
  }, [pollMs]);

  const pending = useMemo(
    () => orders.filter((o) => o.status === 'Pending' || o.status === 'Confirmed'),
    [orders]
  );
  const preparing = useMemo(() => orders.filter((o) => o.status === 'Preparing'), [orders]);

  return (
    <div className="min-h-dvh bg-luxury-dark px-3 py-3 text-luxury-light">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 rounded-2xl border border-luxury-gray-light bg-luxury-gray/40 p-3">
        <div>
          <div className="text-lg font-semibold text-luxury-gold">KITCHEN MODE</div>
          <div className="text-xs text-luxury-light/70">
            Auto-refresh {Math.round(pollMs / 1000)}s · {polledAt ? `Last: ${new Date(polledAt).toLocaleTimeString()}` : ''}
          </div>
        </div>
        <div className="flex gap-2">
          <Button className="min-h-touch bg-luxury-gold text-black hover:bg-luxury-gold-light" onClick={() => window.print()}>
            PRINT
          </Button>
          <Button variant="outline" className="min-h-touch border-luxury-gray-light bg-luxury-dark/30 hover:border-luxury-gold">
            STATUS
          </Button>
        </div>
      </div>

      <div className="mx-auto mt-3 grid w-full max-w-6xl gap-3 md:grid-cols-2">
        <Card className="border border-luxury-gray-light bg-luxury-gray/40 p-3">
          <div className="text-base font-semibold text-luxury-gold">Pending</div>
          <div className="mt-3 grid gap-2">
            {pending.map((o) => (
              <div key={o.orderNumber} className="rounded-2xl border border-luxury-gray-light bg-luxury-dark/20 p-4">
                <div className="text-2xl font-semibold">{o.orderNumber}</div>
                <div className="mt-2 text-lg text-luxury-light/80">{o.items} items · ₹{o.totalInr}</div>
              </div>
            ))}
            {pending.length === 0 && (
              <div className="rounded-2xl border border-luxury-gray-light bg-luxury-dark/20 p-4 text-sm text-luxury-light/70">
                No pending orders.
              </div>
            )}
          </div>
        </Card>

        <Card className="border border-luxury-gray-light bg-luxury-gray/40 p-3">
          <div className="text-base font-semibold text-luxury-gold">Preparing</div>
          <div className="mt-3 grid gap-2">
            {preparing.map((o) => (
              <div key={o.orderNumber} className="rounded-2xl border border-luxury-gray-light bg-luxury-dark/20 p-4">
                <div className="text-2xl font-semibold">{o.orderNumber}</div>
                <div className="mt-2 text-lg text-luxury-light/80">{o.items} items · ₹{o.totalInr}</div>
              </div>
            ))}
            {preparing.length === 0 && (
              <div className="rounded-2xl border border-luxury-gray-light bg-luxury-dark/20 p-4 text-sm text-luxury-light/70">
                No orders in preparation.
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}

