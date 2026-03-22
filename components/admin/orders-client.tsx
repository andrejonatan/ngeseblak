'use client';

import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { supabase } from '@/lib/supabase/client';

const filters = ['All', 'pending', 'confirmed', 'preparing', 'completed', 'cancelled'] as const;

export function AdminOrdersClient() {
  const [filter, setFilter] = useState<(typeof filters)[number]>('All');
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      const todayStart = new Date();
      todayStart.setHours(0, 0, 0, 0);
      const { data } = await supabase
        .from('orders')
        .select('order_number, status, pricing, delivery_info, created_at')
        .gte('created_at', todayStart.toISOString())
        .order('created_at', { ascending: false });
      setOrders(data || []);
      setLoading(false);
    }
    load();
  }, []);

  const rows = useMemo(() =>
    filter === 'All' ? orders : orders.filter(o => o.status === filter),
    [filter, orders]
  );

  return (
    <div className="px-4 pb-16">
      <div className="mx-auto w-full max-w-6xl pt-6">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
          <h1 className="text-3xl sm:text-4xl">Orders</h1>
          <p className="mt-2 text-sm text-luxury-light/75">All orders with status filters.</p>
        </motion.div>

        <Card className="mt-6 border border-luxury-gray-light bg-luxury-gray/40 p-4">
          <Tabs value={filter} onValueChange={(v) => setFilter(v as any)}>
            <TabsList className="h-auto w-full flex-wrap justify-start gap-2 bg-transparent p-0">
              {filters.map((f) => (
                <TabsTrigger key={f} value={f}
                  className="min-h-touch rounded-xl border border-luxury-gray-light bg-luxury-dark/30 text-luxury-light capitalize data-[state=active]:border-luxury-gold data-[state=active]:bg-luxury-gray/50">
                  {f}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </Card>

        <Card className="mt-4 overflow-hidden border border-luxury-gray-light bg-luxury-gray/40">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-luxury-gold border-t-transparent" />
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="border-luxury-gray-light">
                  <TableHead className="text-luxury-light/80">Order</TableHead>
                  <TableHead className="text-luxury-light/80">Customer</TableHead>
                  <TableHead className="text-luxury-light/80">Type</TableHead>
                  <TableHead className="text-luxury-light/80">Status</TableHead>
                  <TableHead className="text-right text-luxury-light/80">Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="py-8 text-center text-luxury-light/40">No orders found</TableCell>
                  </TableRow>
                ) : rows.map((o) => (
                  <TableRow key={o.order_number} className="border-luxury-gray-light">
                    <TableCell className="font-mono text-sm font-medium text-luxury-gold">{o.order_number}</TableCell>
                    <TableCell>{o.delivery_info?.name || 'Guest'}</TableCell>
                    <TableCell className="capitalize">{o.delivery_info?.type || 'delivery'}</TableCell>
                    <TableCell><span className="capitalize">{o.status}</span></TableCell>
                    <TableCell className="text-right text-luxury-gold">₹{o.pricing?.total || 0}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </Card>
      </div>
    </div>
  );
}
