'use client';

import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { Calendar } from '@/components/ui/calendar';
import { Card } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

const demo = [
  { id: 'r1', name: 'Meera', guests: 4, time: '7:30 PM', phone: '+91 90000 00000' },
  { id: 'r2', name: 'Aarav', guests: 2, time: '8:00 PM', phone: '+91 90000 00000' },
  { id: 'r3', name: 'Kabir', guests: 6, time: '9:15 PM', phone: '+91 90000 00000' },
];

export function AdminReservationsClient() {
  const [date, setDate] = useState<Date | undefined>(new Date());
  const rows = useMemo(() => demo, []);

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
              <Calendar
                mode="single"
                selected={date}
                onSelect={setDate}
                className="rounded-2xl border border-luxury-gray-light bg-luxury-dark/30"
              />
            </div>
            <div className="mt-3 text-xs text-luxury-light/70">
              Showing: {date ? format(date, 'PPP') : '—'}
            </div>
          </Card>

          <Card className="overflow-hidden border border-luxury-gray-light bg-luxury-gray/40">
            <Table>
              <TableHeader>
                <TableRow className="border-luxury-gray-light">
                  <TableHead className="text-luxury-light/80">Name</TableHead>
                  <TableHead className="text-luxury-light/80">Guests</TableHead>
                  <TableHead className="text-luxury-light/80">Time</TableHead>
                  <TableHead className="text-luxury-light/80">Phone</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((r) => (
                  <TableRow key={r.id} className="border-luxury-gray-light">
                    <TableCell className="font-medium">{r.name}</TableCell>
                    <TableCell className="text-luxury-gold">{r.guests}</TableCell>
                    <TableCell className="text-luxury-light/80">{r.time}</TableCell>
                    <TableCell className="text-luxury-light/80">{r.phone}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </div>
      </div>
    </div>
  );
}

