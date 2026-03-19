'use client';
import { useEffect } from 'react';
import { useUserInfo } from '@/lib/hooks/use-user-info';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { toast } from '@/hooks/use-toast';

export default function EventsPage() {
  const [submitting, setSubmitting] = useState(false);
  const { userInfo } = useUserInfo();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');

  useEffect(() => {
    if (userInfo.name) setName(prev => prev || userInfo.name);
    if (userInfo.phone) setPhone(prev => prev || userInfo.phone);
  }, [userInfo]);

  const [email, setEmail] = useState('');
  const [guests, setGuests] = useState('');
  const [details, setDetails] = useState('');

  const isPhoneValid = /^[6-9]\d{9}$/.test(phone.trim());
  const isFormValid = name.trim().length >= 2 && isPhoneValid;

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!isFormValid) return;
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      toast({
        title: 'Query Submitted Successfully!',
        description: 'We will contact you within 24 hours. Thank you for choosing Blossom Cafe!',
      });
      setName('');
      setPhone('');
      setEmail('');
      setGuests('');
      setDetails('');
    }, 600);
  }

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
                <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your full name" className="min-h-touch border-luxury-gray-light bg-luxury-dark/40 text-luxury-light" />
                {name.length > 0 && name.trim().length < 2 && (<p className="text-xs text-red-400">Name must be at least 2 characters</p>)}
              </div>
              <div className="grid gap-2">
                <Label>Phone <span className="text-red-400">*</span></Label>
                <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="10-digit mobile number" maxLength={10} className="min-h-touch border-luxury-gray-light bg-luxury-dark/40 text-luxury-light" />
                {phone.length > 0 && !isPhoneValid && (<p className="text-xs text-red-400">Enter a valid 10-digit Indian mobile number</p>)}
              </div>
              <div className="grid gap-2">
                <Label>Email <span className="text-xs text-luxury-light/50">(optional)</span></Label>
                <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="your@email.com" className="min-h-touch border-luxury-gray-light bg-luxury-dark/40 text-luxury-light" />
              </div>
              <div className="grid gap-2">
                <Label>Expected guests <span className="text-xs text-luxury-light/50">(optional)</span></Label>
                <Input type="number" value={guests} onChange={(e) => { const val = Math.min(50, Math.max(0, Number(e.target.value))); setGuests(String(val)); }} min={0} max={50} placeholder="0 - 50" className="min-h-touch border-luxury-gray-light bg-luxury-dark/40 text-luxury-light" />
              </div>
            </div>
            <div className="grid gap-2">
              <Label>Event details</Label>
              <Textarea value={details} onChange={(e) => setDetails(e.target.value)} className="min-h-touch border-luxury-gray-light bg-luxury-dark/40 text-luxury-light" placeholder="Occasion, date/time, preferences, budget, etc." />
            </div>
            <Button type="submit" className="min-h-touch bg-luxury-gold text-black hover:bg-luxury-gold-light disabled:opacity-50 disabled:cursor-not-allowed" disabled={submitting || !isFormValid}>
              {submitting ? 'Submitting...' : 'Submit inquiry'}
            </Button>
            {!isFormValid && (<p className="text-center text-xs text-luxury-light/50">Please fill in Name and Phone to submit</p>)}
          </form>
        </Card>
      </div>
    </div>
  );
}
