'use client';

import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { Calendar } from '@/components/ui/calendar';
import { Card } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { supabase } from '@/lib/supabase/client';

export function AdminReservationsClient() {
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [reservations, setReservations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      const { data } = await supabase
        .from('reservations')
        .select('*')
        .order('created_at', { ascending: false });
      setReservations(data || []);
      setLoading(false);
    }
    load();
  }, []);

  const rows = useMemo(() => {
    if (!date) return reservations;
    const dateStr = format(date, 'yyyy-MM-dd');
    return reservations.filter(r => r.date === dateStr || r.reservation_date === dateStr);
  }, [date, reservations]);

  return (
    <div className="px-4 pb-16">
      <div className="mx-auto w-full max-w-6xl pt-6">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
          <h1 className="text-3xl sm:text-4xl">Reservations</h1>
          <p className="mt-2 text-sm text-luxury-light/75">Calendar + table view.</p>
        </motion.div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[380px_1fr]">
          <Card className="border border-luxury-gray-light bg-luxury-gray/40 p-4">
            <div className="text-sm font-semibold">Select date</div>
            <div className="mt-4">
              <Calendar mode="single" selected={date} onSelect={setDate}
                className="rounded-2xl border border-luxury-gray-light bg-luxury-dark/30" />
            </div>
            <div className="mt-3 text-xs text-luxury-light/70">
              Showing: {date ? format(date, 'PPP') : '—'} · {rows.length} reservation{rows.length !== 1 ? 's' : ''}
            </div>
          </Card>

          <Card className="overflow-hidden border border-luxury-gray-light bg-luxury-gray/40">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="h-6 w-6 animate-spin rounded-full border-2 border-luxury-gold border-t-transparent" />
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow className="border-luxury-gray-light">
                    <TableHead className="text-luxury-light/80">Name</TableHead>
                    <TableHead className="text-luxury-light/80">Guests</TableHead>
                    <TableHead className="text-luxury-light/80">Time</TableHead>
                    <TableHead className="text-luxury-light/80">Phone</TableHead>
                    <TableHead className="text-luxury-light/80">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="py-8 text-center text-luxury-light/40">No reservations for this date</TableCell>
                    </TableRow>
                  ) : rows.map((r) => (
                    <TableRow key={r.id} className="border-luxury-gray-light">
                      <TableCell className="font-medium">{r.customer_name || r.name || 'Guest'}</TableCell>
                      <TableCell className="text-luxury-gold">{r.guests || r.party_size || '—'}</TableCell>
                      <TableCell className="text-luxury-light/80">{r.time_slot || r.time || '—'}</TableCell>
                      <TableCell className="text-luxury-light/80">{r.customer_phone || r.phone || '—'}</TableCell>
                      <TableCell className="capitalize text-luxury-light/80">{r.status || 'pending'}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
