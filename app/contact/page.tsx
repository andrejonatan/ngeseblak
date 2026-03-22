'use client';
import React from 'react';

import type { Metadata } from 'next';
import { useSiteSettings } from '@/lib/hooks/use-site-settings';
import { supabase } from '@/lib/supabase/client';
import { useUserInfo } from '@/lib/hooks/use-user-info';
import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';



export default function ContactPage() {
  const settings = useSiteSettings();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { isGuest } = useUserInfo();
  const [showConGate, setShowConGate] = React.useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    if (isGuest) { e.preventDefault(); setShowConGate(true); return; }
    e.preventDefault();
    if (!name.trim() || !message.trim()) {
      setError('Please enter your name and message.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const { error: dbError } = await supabase.from('contact_messages').insert({
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        message: message.trim(),
        created_at: new Date().toISOString(),
      });
      if (dbError) throw dbError;
      setSuccess(true);
      setName(''); setPhone(''); setEmail(''); setMessage('');
    } catch {
      setError('Failed to send message. Please try WhatsApp or call us directly.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="px-4 pb-16">
      <div className="mx-auto w-full max-w-6xl pt-6">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
          <h1 className="text-3xl sm:text-4xl">Contact</h1>
          <p className="mt-2 text-sm text-luxury-light/75">
            Questions, feedback, or catering? We're here.
          </p>
        </motion.div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_420px]">
          <Card className="border border-luxury-gray-light bg-luxury-gray/40 p-6">
            <div className="text-sm font-semibold">Send a message</div>
            {success ? (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-6 text-center"
              >
                <div className="text-2xl">🌸</div>
                <div className="mt-2 text-sm font-semibold text-emerald-400">Message sent!</div>
                <div className="mt-1 text-xs text-luxury-light/60">We'll get back to you soon.</div>
                <Button
                  onClick={() => setSuccess(false)}
                  className="mt-4 bg-luxury-gold text-black hover:bg-luxury-gold-light"
                >
                  Send another
                </Button>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-4 grid gap-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="grid gap-2">
                    <Label>Name <span className="text-red-400">*</span></Label>
                    <Input
                      value={name}
                      onChange={e => setName(e.target.value)}
                      placeholder="Your name"
                      className="min-h-touch border-luxury-gray-light bg-luxury-dark/40 text-luxury-light"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label>Phone</Label>
                    <Input
                      value={phone}
                      onChange={e => setPhone(e.target.value)}
                      placeholder="Your phone number"
                      className="min-h-touch border-luxury-gray-light bg-luxury-dark/40 text-luxury-light"
                    />
                  </div>
                </div>
                <div className="grid gap-2">
                  <Label>Email</Label>
                  <Input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="Your email address"
                    className="min-h-touch border-luxury-gray-light bg-luxury-dark/40 text-luxury-light"
                  />
                </div>
                <div className="grid gap-2">
                  <Label>Message <span className="text-red-400">*</span></Label>
                  <Textarea
                    value={message}
                    onChange={e => setMessage(e.target.value)}
                    placeholder="How can we help you?"
                    rows={4}
                    className="min-h-touch border-luxury-gray-light bg-luxury-dark/40 text-luxury-light"
                  />
                </div>
                {error && (
                  <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-400">
                    {error}
                  </div>
                )}
                <Button
                  type="submit"
                  disabled={submitting}
                  className="min-h-touch bg-luxury-gold text-black hover:bg-luxury-gold-light disabled:opacity-70"
                >
                  {submitting ? 'Sending…' : 'Send Message'}
                </Button>
              </form>
            )}
          </Card>

          <div className="space-y-3">
            <Card className="border border-luxury-gray-light bg-luxury-gray/40 p-6">
              <div className="text-sm font-semibold">Visit & contact</div>
              <div className="mt-3 space-y-2 text-sm text-luxury-light/80">
                <div>Blossom Cafe (100% Veg)</div>
                <div>Valmiky Chowk, Paonta Sahib, Himachal Pradesh</div>
                <div>Hours: 9:00 AM – 11:00 PM, Monday to Sunday</div>
                <div className="pt-2">
                  Phone 1:{' '}
                  <Link href={"tel:" + settings.phone1.replace(/\s/g, "")} className="font-medium text-luxury-gold hover:underline">
                    {settings.phone1}
                  </Link>
                </div>
                <div>
                  Phone 2:{' '}
                  <Link href={"tel:" + settings.phone2.replace(/\s/g, "")} className="font-medium text-luxury-gold hover:underline">
                    {settings.phone2}
                  </Link>
                </div>
                <div>
                  WhatsApp:{' '}
                  <Link href={"https://wa.me/" + settings.whatsapp.replace(/[^0-9]/g, "")} target="_blank" rel="noreferrer" className="font-medium text-luxury-gold hover:underline">
                    {settings.whatsapp}
                  </Link>
                </div>
                <div>
                  Email:{' '}
                  <Link href="mailto:blossomcafe@email.com" className="font-medium text-luxury-gold hover:underline">
                    blossomcafe@email.com
                  </Link>
                </div>
              </div>
              <div className="mt-4 flex gap-2">
                <Link href={"tel:" + settings.phone1.replace(/\s/g, "")} className="w-full">
                  <Button variant="outline" className="min-h-touch w-full border-luxury-gray-light bg-luxury-dark/30 hover:border-luxury-gold">
                    Call
                  </Button>
                </Link>
                <Link href={"https://wa.me/" + settings.whatsapp.replace(/[^0-9]/g, "")} target="_blank" rel="noreferrer" className="w-full">
                  <Button className="min-h-touch w-full bg-luxury-gold text-black hover:bg-luxury-gold-light">
                    WhatsApp
                  </Button>
                </Link>
              </div>
            </Card>

            <Card className="border border-luxury-gray-light bg-luxury-gray/40 p-2">
              <button
                type="button"
                onClick={() => window.open('https://www.google.com/maps/place/Blossom+Cafe/@30.4378987,77.6199092,20z', '_blank')}
                className="relative block w-full overflow-hidden rounded-2xl border border-luxury-gray-light text-left"
              >
                <iframe
                  title="Blossom Cafe map"
                  className="h-72 w-full"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d424.8!2d77.6199092!3d30.4378987!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x390f23b7bd26662d%3A0x8272fee6c2d6c485!2sBlossom%20Cafe!5e0!3m2!1sen!2sin!4v1700000000000"
                />
              </button>
            </Card>
          </div>
        </div>
      </div>
      {showConGate && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4" style={{background:'rgba(0,0,0,0.92)',backdropFilter:'blur(12px)'}}>
          <div className="w-full max-w-md rounded-3xl p-8" style={{background:'linear-gradient(135deg,rgba(20,15,5,0.99),rgba(10,8,3,0.99))',border:'1px solid rgba(212,175,55,0.3)'}}>
            <div className="text-center mb-6">
              <div className="text-4xl mb-3">🔐</div>
              <h2 className="text-xl font-semibold text-luxury-gold">Login Required</h2>
              <p className="text-sm text-luxury-light/50 mt-2">Please login to send a message.</p>
            </div>
            <button onClick={()=>setShowConGate(false)} className="w-full rounded-xl bg-luxury-gold py-4 text-sm font-semibold text-black hover:bg-luxury-gold-light">
              OK, I understand
            </button>
          </div>
        </div>
      )}
    </div>
  );
}