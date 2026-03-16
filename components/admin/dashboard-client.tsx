'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

const revenue = [
  { day: 'Mon', amount: 12400 },
  { day: 'Tue', amount: 9800 },
  { day: 'Wed', amount: 15600 },
  { day: 'Thu', amount: 11200 },
  { day: 'Fri', amount: 20100 },
  { day: 'Sat', amount: 24700 },
  { day: 'Sun', amount: 18900 },
];

const recentOrders = [
  { orderNumber: 'BC2603161023', status: 'Preparing', total: 1249 },
  { orderNumber: 'BC2603161144', status: 'Confirmed', total: 899 },
  { orderNumber: 'BC2603161288', status: 'Pending', total: 499 },
  { orderNumber: 'BC2603161399', status: 'Ready', total: 1599 },
];

export function AdminDashboardClient() {
  return (
    <div className="px-4 pb-16">
      <div className="mx-auto w-full max-w-6xl pt-6">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
          <h1 className="text-3xl sm:text-4xl">Dashboard</h1>
          <p className="mt-2 text-sm text-luxury-light/75">Admin KPIs and operations overview.</p>
        </motion.div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: 'Today orders', value: '84' },
            { label: 'Revenue', value: '₹1,89,000' },
            { label: 'Avg. prep time', value: '14 min' },
            { label: 'Refunds', value: '₹2,400' },
          ].map((k) => (
            <Card key={k.label} className="border border-luxury-gray-light bg-luxury-gray/40 p-4 transition-colors hover:border-luxury-gold">
              <div className="text-xs text-luxury-light/70">{k.label}</div>
              <div className="mt-2 text-2xl font-semibold text-luxury-gold">{k.value}</div>
            </Card>
          ))}
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_420px]">
          <Card className="border border-luxury-gray-light bg-luxury-gray/40 p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-semibold">Revenue (last 7 days)</div>
                <div className="mt-1 text-xs text-luxury-light/70">Demo chart (wire to DB later)</div>
              </div>
              <Link href="/admin/orders">
                <Button variant="outline" className="min-h-touch border-luxury-gray-light bg-luxury-dark/30 hover:border-luxury-gold">
                  View orders
                </Button>
              </Link>
            </div>
            <div className="mt-4 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={revenue}>
                  <XAxis dataKey="day" stroke="rgba(245,245,245,0.6)" />
                  <YAxis stroke="rgba(245,245,245,0.6)" />
                  <Tooltip
                    contentStyle={{
                      background: '#1E1E1E',
                      border: '1px solid #2A2A2A',
                      color: '#F5F5F5',
                    }}
                  />
                  <Line type="monotone" dataKey="amount" stroke="#D4AF37" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card className="border border-luxury-gray-light bg-luxury-gray/40 p-4">
            <div className="flex items-center justify-between">
              <div className="text-sm font-semibold">Recent orders</div>
              <Link href="/admin/orders/live">
                <Button variant="outline" className="min-h-touch border-luxury-gray-light bg-luxury-dark/30 hover:border-luxury-gold">
                  Live board
                </Button>
              </Link>
            </div>
            <div className="mt-4 space-y-2">
              {recentOrders.map((o) => (
                <div key={o.orderNumber} className="flex items-center justify-between rounded-xl border border-luxury-gray-light bg-luxury-dark/20 px-3 py-3">
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium">{o.orderNumber}</div>
                    <div className="mt-1 text-xs text-luxury-light/70">{o.status}</div>
                  </div>
                  <div className="shrink-0 text-sm font-semibold text-luxury-gold">₹{o.total}</div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

