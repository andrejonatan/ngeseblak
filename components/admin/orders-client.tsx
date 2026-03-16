'use client';

import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

const all = [
  { orderNumber: 'BC2603161001', status: 'Pending', totalInr: 499, channel: 'Delivery' },
  { orderNumber: 'BC2603161002', status: 'Confirmed', totalInr: 899, channel: 'Pickup' },
  { orderNumber: 'BC2603161003', status: 'Preparing', totalInr: 1249, channel: 'Delivery' },
  { orderNumber: 'BC2603161004', status: 'Ready', totalInr: 1599, channel: 'Pickup' },
  { orderNumber: 'BC2603161005', status: 'Delivered', totalInr: 799, channel: 'Delivery' },
];

const filters = ['All', 'Pending', 'Confirmed', 'Preparing', 'Ready', 'Delivered', 'Cancelled'] as const;

export function AdminOrdersClient() {
  const [filter, setFilter] = useState<(typeof filters)[number]>('All');
  const rows = useMemo(() => (filter === 'All' ? all : all.filter((o) => o.status === filter)), [filter]);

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
                <TabsTrigger
                  key={f}
                  value={f}
                  className="min-h-touch rounded-xl border border-luxury-gray-light bg-luxury-dark/30 text-luxury-light data-[state=active]:border-luxury-gold data-[state=active]:bg-luxury-gray/50"
                >
                  {f}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </Card>

        <Card className="mt-4 overflow-hidden border border-luxury-gray-light bg-luxury-gray/40">
          <Table>
            <TableHeader>
              <TableRow className="border-luxury-gray-light">
                <TableHead className="text-luxury-light/80">Order</TableHead>
                <TableHead className="text-luxury-light/80">Channel</TableHead>
                <TableHead className="text-luxury-light/80">Status</TableHead>
                <TableHead className="text-right text-luxury-light/80">Total</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((o) => (
                <TableRow key={o.orderNumber} className="border-luxury-gray-light">
                  <TableCell className="font-medium">{o.orderNumber}</TableCell>
                  <TableCell className="text-luxury-light/80">{o.channel}</TableCell>
                  <TableCell className="text-luxury-gold">{o.status}</TableCell>
                  <TableCell className="text-right font-semibold">₹{o.totalInr}</TableCell>
                </TableRow>
              ))}
              {rows.length === 0 && (
                <TableRow className="border-luxury-gray-light">
                  <TableCell colSpan={4} className="py-10 text-center text-sm text-luxury-light/70">
                    No orders in this status.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </Card>
      </div>
    </div>
  );
}

