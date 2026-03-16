'use client';

import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

type LiveOrder = {
  orderNumber: string;
  status: 'Pending' | 'Confirmed' | 'Preparing' | 'Ready';
  totalInr: number;
  items: number;
  updatedAt: string;
};

const columns: Array<LiveOrder['status']> = ['Pending', 'Confirmed', 'Preparing', 'Ready'];

export function LiveOrdersBoard({ pollMs }: { pollMs: number }) {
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

  const grouped = useMemo(() => {
    const map = new Map(columns.map((c) => [c, [] as LiveOrder[]]));
    orders.forEach((o) => map.get(o.status)?.push(o));
    return map;
  }, [orders]);

  return (
    <div className="px-4 pb-16">
      <div className="mx-auto w-full max-w-6xl pt-6">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
          <h1 className="text-3xl sm:text-4xl">Live orders</h1>
          <p className="mt-2 text-sm text-luxury-light/75">
            Kanban board (auto-refresh {Math.round(pollMs / 1000)}s). {polledAt ? `Last: ${new Date(polledAt).toLocaleTimeString()}` : ''}
          </p>
        </motion.div>

        <div className="mt-6 grid gap-3 lg:grid-cols-4">
          {columns.map((col) => (
            <Card key={col} className="border border-luxury-gray-light bg-luxury-gray/40 p-3">
              <div className="flex items-center justify-between">
                <div className="text-sm font-semibold text-luxury-gold">{col}</div>
                <div className="text-xs text-luxury-light/60">{grouped.get(col)?.length ?? 0}</div>
              </div>
              <div className="mt-3 space-y-2">
                {(grouped.get(col) ?? []).map((o) => (
                  <div key={o.orderNumber} className="rounded-xl border border-luxury-gray-light bg-luxury-dark/20 p-3 transition-colors hover:border-luxury-gold">
                    <div className="text-sm font-medium">{o.orderNumber}</div>
                    <div className="mt-1 flex items-center justify-between text-xs text-luxury-light/70">
                      <span>{o.items} items</span>
                      <span className="text-luxury-gold">₹{o.totalInr}</span>
                    </div>
                    <Button
                      variant="outline"
                      className="mt-3 min-h-touch w-full border-luxury-gray-light bg-luxury-dark/30 hover:border-luxury-gold"
                      onClick={() => {}}
                    >
                      Update status
                    </Button>
                  </div>
                ))}
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}

