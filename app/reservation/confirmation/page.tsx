'use client';

import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle, Download, Home, CalendarDays } from 'lucide-react';

export default function ReservationConfirmationPage() {
  const sp = useSearchParams();
  const [refNumber, setRefNumber] = useState('BLS000000');
  useEffect(() => {
    setRefNumber('BLS' + String(Math.floor(100000 + Math.random() * 900000)));
  }, []);

  const table = sp.get('table') || '—';
  const slot = sp.get('slot') || '—';
  const date = sp.get('date') || '—';
  const guests = sp.get('guests') || '—';
  const name = sp.get('name') || 'Guest';

  const tableNames: Record<string, string> = {
    '1': 'Window Table 1 (4 seats)',
    '2': 'Window Table 2 (4 seats)',
    '3': 'Sofa Table (4 seats)',
    '4': 'Center Table 1 (4 seats)',
    '5': 'Center Table 2 (4 seats)',
    '6': 'Wall Table 1 (2 seats)',
    '7': 'Wall Table 2 (2 seats)',
    '8': 'Wall Table 3 (2 seats)',
  };

  const tableName = tableNames[table] || `Table ${table}`;

  function formatDate(d: string) {
    try {
      return new Date(d).toLocaleDateString('en-IN', {
        weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
      });
    } catch { return d; }
  }

  function handleWhatsApp() {
    const msg = encodeURIComponent(
      `🌸 *Blossom Cafe — Table Booking Confirmed!*\n\n` +
      `📋 Booking Ref: *${refNumber}*\n` +
      `👤 Name: ${name}\n` +
      `📅 Date: ${date}\n` +
      `⏰ Time: ${slot}\n` +
      `🪑 Table: ${tableName}\n` +
      `👥 Guests: ${guests}\n\n` +
      `Please arrive 10 minutes before your slot and show this message at the entrance.\n\n` +
      `Thank you for choosing Blossom Cafe! 🌸`
    );
    window.open('https://wa.me/?text=' + msg, '_blank');
  }

  return (
    <>
      {/* Print styles */}
      <style>{`
        @media print {
          body * { visibility: hidden !important; }
          #receipt, #receipt * { visibility: visible !important; }
          #receipt { 
            position: fixed !important; 
            top: 0 !important; 
            left: 0 !important;
            width: 100% !important;
            background: white !important;
            color: black !important;
            padding: 20px !important;
          }
          .no-print { display: none !important; }
          .print-text { color: black !important; }
        }
      `}</style>

      <div className="min-h-screen px-4 pb-16" suppressHydrationWarning>
        <div className="mx-auto w-full max-w-lg pt-8">

          {/* Success header */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="no-print text-center"
          >
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border-2 border-emerald-400/30 bg-emerald-400/10">
              <CheckCircle className="h-10 w-10 text-emerald-400" />
            </div>
            <h1 className="mt-4 text-3xl font-semibold">Table Booked! 🎉</h1>
            <p className="mt-2 text-sm text-luxury-light/60">
              Your reservation is confirmed. Show this receipt at the cafe.
            </p>
          </motion.div>

          {/* Receipt card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mt-6"
          >
            <Card
              id="receipt"
              className="overflow-hidden border border-luxury-gold/30 bg-luxury-gray/40"
            >
              {/* Receipt header */}
              <div className="bg-luxury-gold/10 px-6 py-5 text-center">
                <div className="text-xl font-bold text-luxury-gold">🌸 Blossom Cafe</div>
                <div className="mt-1 text-xs text-luxury-light/60">
                  Valmiky Chowk, Paonta Sahib, Himachal Pradesh
                </div>
                <div className="mt-0.5 text-xs text-luxury-light/50">
                  +91 8894254818 · blossomcafe@email.com
                </div>
              </div>

              {/* Receipt body */}
              <div className="px-6 py-5">
                {/* Reference number */}
                <div className="mb-4 text-center">
                  <div className="text-xs text-luxury-light/50 uppercase tracking-wider">Booking Reference</div>
                  <div className="mt-1 text-2xl font-bold tracking-widest text-luxury-gold">
                    {refNumber}
                  </div>
                  <div className="mt-1 rounded-full bg-emerald-400/10 px-3 py-1 text-xs font-semibold text-emerald-400 inline-block">
                    ✓ Confirmed
                  </div>
                </div>

                <div className="my-4 border-t border-dashed border-luxury-gray-light" />

                {/* Details */}
                <div className="space-y-3">
                  {[
                    { label: 'Guest Name', value: name },
                    { label: 'Date', value: formatDate(date) },
                    { label: 'Time Slot', value: slot },
                    { label: 'Table', value: tableName },
                    { label: 'Guests', value: `${guests} person${Number(guests) > 1 ? 's' : ''}` },
                    { label: 'Deposit Paid', value: '₹300' },
                    { label: 'Balance Due', value: 'At cafe (adjusted in bill)' },
                  ].map(({ label, value }) => (
                    <div key={label} className="flex items-start justify-between gap-4">
                      <span className="text-sm text-luxury-light/50 shrink-0">{label}</span>
                      <span className="text-sm font-medium text-right">{value}</span>
                    </div>
                  ))}
                </div>

                <div className="my-4 border-t border-dashed border-luxury-gray-light" />

                {/* Important note */}
                <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 px-4 py-3">
                  <div className="text-xs font-semibold text-amber-400">Important</div>
                  <div className="mt-1 text-xs text-luxury-light/60">
                    Please arrive 10 minutes before your slot. Show this booking reference at the entrance. 
                    Your ₹300 deposit will be adjusted in your final bill.
                  </div>
                </div>

                <div className="mt-4 text-center text-xs text-luxury-light/30">
                  Thank you for choosing Blossom Cafe 🌸
                </div>
              </div>
            </Card>
          </motion.div>

          {/* Action buttons */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="no-print mt-4 grid gap-3"
          >
            <Button
              onClick={handleWhatsApp}
              className="min-h-touch w-full bg-luxury-gold text-black hover:bg-luxury-gold-light"
            >
              
              📲 Save to WhatsApp
            </Button>

            <div className="grid grid-cols-2 gap-3">
              <Link href="/">
                <Button variant="outline" className="min-h-touch w-full border-luxury-gray-light bg-luxury-dark/30 hover:border-luxury-gold">
                  <Home className="mr-2 h-4 w-4" /> Home
                </Button>
              </Link>
              <Link href="/reservation">
                <Button variant="outline" className="min-h-touch w-full border-luxury-gray-light bg-luxury-dark/30 hover:border-luxury-gold">
                  <CalendarDays className="mr-2 h-4 w-4" /> Book Again
                </Button>
              </Link>
            </div>
          </motion.div>

        </div>
      </div>
    </>
  );
}
