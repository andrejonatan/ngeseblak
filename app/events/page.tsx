'use client';
import React from 'react';

import type { Metadata } from 'next';
import { useEffect, useState } from 'react';
import { useUserInfo } from '@/lib/hooks/use-user-info';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import Link from 'next/link';
import { supabase } from '@/lib/supabase/client';



export default function EventsPage() {
  const router = useRouter();
  const { userInfo } = useUserInfo();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [guests, setGuests] = useState('');
  const [eventType, setEventType] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [details, setDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { isGuest } = useUserInfo();
  const [showEvGate, setShowEvGate] = React.useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [bookingNumber, setBookingNumber] = useState('');

  useEffect(() => {
    if (userInfo.name) setName(prev => prev || userInfo.name);
    if (userInfo.phone) setPhone(prev => prev || userInfo.phone);
  }, [userInfo]);

  const isPhoneValid = /^[6-9]\d{9}$/.test(phone.trim());
  const isFormValid = name.trim().length >= 2 && isPhoneValid && eventType.trim().length > 0;

  async function handleSubmit(e: React.FormEvent) {
    if (isGuest) { e.preventDefault(); setShowEvGate(true); return; }
    e.preventDefault();
    if (!isFormValid) return;
    setSubmitting(true);
    setError('');

    try {
      const num = 'EVT' + Math.floor(100000 + Math.random() * 900000);
      const { error: dbError } = await supabase.from('event_bookings').insert({
        booking_number: num,
        customer_info: { name: name.trim(), phone: phone.trim(), email: email.trim() },
        event_type: eventType.trim(),
        event_date: eventDate || null,
        expected_guests: parseInt(guests) || 0,
        requirements: details.trim(),
        status: 'inquiry',
      });

      if (dbError) throw dbError;

      setBookingNumber(num);
      setSubmitted(true);
    } catch (err: any) {
      setError('Failed to submit. Please try again.');
      console.error(err);
    }
    setSubmitting(false);
  }

  // ── Success screen ──────────────────────────────────────────────────────────
  if (submitted) {
    return (
      <div className="px-4 pb-16">
        <div className="mx-auto w-full max-w-lg pt-16">
          <AnimatePresence>
            <motion.div
              initial={{ opacity: 0, y: -30, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ type: 'spring', damping: 20 }}
              className="rounded-3xl border border-emerald-500/30 bg-emerald-500/5 p-8 text-center"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', damping: 15, delay: 0.2 }}
                className="text-6xl mb-4"
              >
                🎉
              </motion.div>
              <h2 className="text-2xl font-playfair text-luxury-gold mb-2">Query Submitted!</h2>
              <p className="text-sm text-luxury-light/60 mb-4">
                Thank you, <strong className="text-luxury-light">{name}</strong>! Your event inquiry has been received.
              </p>
              <div className="rounded-xl border border-luxury-gold/20 bg-luxury-gold/5 px-4 py-3 mb-6">
                <div className="text-xs text-luxury-light/40 uppercase tracking-widest mb-1">Booking Reference</div>
                <div className="text-xl font-bold text-luxury-gold font-mono">{bookingNumber}</div>
              </div>
              <p className="text-sm text-luxury-light/50 mb-6">
                We will contact you on <strong className="text-luxury-light">{phone}</strong> within 24 hours to discuss your event.
              </p>
              <div className="flex flex-col gap-3">
                <Link href="/">
                  <Button className="w-full bg-luxury-gold text-black hover:bg-luxury-gold-light">
                    Back to Home →
                  </Button>
                </Link>
                <Link href="/menu">
                  <Button variant="outline" className="w-full border-luxury-gray-light text-luxury-light hover:border-luxury-gold">
                    Browse Menu
                  </Button>
                </Link>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    );
  }

  // ── Form ────────────────────────────────────────────────────────────────────
  return (
    <div className="px-4 pb-16">
      <div className="mx-auto w-full max-w-3xl pt-6">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
          <h1 className="text-3xl sm:text-4xl">Events inquiry</h1>
          <p className="mt-2 text-sm text-luxury-light/75">Planning a celebration? Share details and we will get back quickly.</p>
        </motion.div>

        <Card className="mt-6 border border-luxury-gray-light bg-luxury-gray/40 p-6">
          <form className="grid gap-4" onSubmit={handleSubmit}>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label>Name <span className="text-red-400">*</span></Label>
                <Input value={name} onChange={e => setName(e.target.value)} placeholder="Your full name"
                  className="min-h-touch border-luxury-gray-light bg-luxury-dark/40 text-luxury-light" />
              </div>
              <div className="grid gap-2">
                <Label>Phone <span className="text-red-400">*</span></Label>
                <Input value={phone} onChange={e => setPhone(e.target.value.replace(/\D/g,'').slice(0,10))}
                  placeholder="10-digit mobile number" maxLength={10}
                  className="min-h-touch border-luxury-gray-light bg-luxury-dark/40 text-luxury-light" />
              </div>
              <div className="grid gap-2">
                <Label>Email <span className="text-xs text-luxury-light/50">(optional)</span></Label>
                <Input type="email" value={email} onChange={e => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  className="min-h-touch border-luxury-gray-light bg-luxury-dark/40 text-luxury-light" />
              </div>
              <div className="grid gap-2">
                <Label>Event Type <span className="text-red-400">*</span></Label>
                <select value={eventType} onChange={e => setEventType(e.target.value)}
                  className="min-h-touch rounded-md border border-luxury-gray-light bg-luxury-dark/40 px-3 text-sm text-luxury-light focus:border-luxury-gold focus:outline-none">
                  <option value="">Select event type</option>
                  <option value="Birthday Party">Birthday Party</option>
                  <option value="Anniversary">Anniversary</option>
                  <option value="Corporate Event">Corporate Event</option>
                  <option value="Wedding Reception">Wedding Reception</option>
                  <option value="Family Gathering">Family Gathering</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div className="grid gap-2">
                <Label>Event Date <span className="text-xs text-luxury-light/50">(optional)</span></Label>
                <Input type="date" value={eventDate} onChange={e => setEventDate(e.target.value)}
                  className="min-h-touch border-luxury-gray-light bg-luxury-dark/40 text-luxury-light" />
              </div>
              <div className="grid gap-2">
                <Label>Expected Guests <span className="text-xs text-luxury-light/50">(optional)</span></Label>
                <Input type="number" value={guests}
                  onChange={e => setGuests(String(Math.min(25, Math.max(0, Number(e.target.value)))))}
                  min={0} max={25} placeholder="0 - 25"
                  className="min-h-touch border-luxury-gray-light bg-luxury-dark/40 text-luxury-light" />
              </div>
            </div>

            <div className="grid gap-2">
              <Label>Event Details <span className="text-xs text-luxury-light/50">(optional)</span></Label>
              <Textarea value={details} onChange={e => setDetails(e.target.value)}
                className="min-h-touch border-luxury-gray-light bg-luxury-dark/40 text-luxury-light"
                placeholder="Occasion, preferences, budget, special requirements, etc." rows={4} />
            </div>

            {error && (
              <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">{error}</p>
            )}

            <Button type="submit"
              className="min-h-touch bg-luxury-gold text-black hover:bg-luxury-gold-light disabled:opacity-50"
              disabled={submitting || !isFormValid}>
              {submitting ? 'Submitting...' : 'Submit Inquiry →'}
            </Button>

            {!isFormValid && (
              <p className="text-center text-xs text-luxury-light/50">
                Please fill in Name, Phone and Event Type to submit
              </p>
            )}
          </form>
        </Card>
      </div>
      {showEvGate && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4" style={{background:'rgba(0,0,0,0.92)',backdropFilter:'blur(12px)'}}>
          <div className="w-full max-w-md rounded-3xl p-8" style={{background:'linear-gradient(135deg,rgba(20,15,5,0.99),rgba(10,8,3,0.99))',border:'1px solid rgba(212,175,55,0.3)'}}>
            <div className="text-center mb-6">
              <div className="text-4xl mb-3">🔐</div>
              <h2 className="text-xl font-semibold text-luxury-gold">Login Required</h2>
              <p className="text-sm text-luxury-light/50 mt-2">Please login to send an event query.</p>
            </div>
            <button onClick={()=>setShowEvGate(false)} className="w-full rounded-xl bg-luxury-gold py-4 text-sm font-semibold text-black hover:bg-luxury-gold-light">
              OK, I understand
            </button>
          </div>
        </div>
      )}
    </div>
  );
}