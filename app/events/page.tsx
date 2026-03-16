'use client';

import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

export default function EventsPage() {
  return (
    <div className="px-4 pb-16">
      <div className="mx-auto w-full max-w-3xl pt-6">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
          <h1 className="text-3xl sm:text-4xl">Events inquiry</h1>
          <p className="mt-2 text-sm text-luxury-light/75">
            Planning a celebration? Share details and we’ll get back quickly.
          </p>
        </motion.div>

        <Card className="mt-6 border border-luxury-gray-light bg-luxury-gray/40 p-6">
          <form className="grid gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label>Name</Label>
                <Input className="min-h-touch border-luxury-gray-light bg-luxury-dark/40 text-luxury-light" />
              </div>
              <div className="grid gap-2">
                <Label>Phone</Label>
                <Input className="min-h-touch border-luxury-gray-light bg-luxury-dark/40 text-luxury-light" />
              </div>
              <div className="grid gap-2">
                <Label>Email</Label>
                <Input type="email" className="min-h-touch border-luxury-gray-light bg-luxury-dark/40 text-luxury-light" />
              </div>
              <div className="grid gap-2">
                <Label>Expected guests</Label>
                <Input type="number" className="min-h-touch border-luxury-gray-light bg-luxury-dark/40 text-luxury-light" />
              </div>
            </div>

            <div className="grid gap-2">
              <Label>Event details</Label>
              <Textarea className="min-h-touch border-luxury-gray-light bg-luxury-dark/40 text-luxury-light" placeholder="Occasion, date/time, preferences, budget, etc." />
            </div>

            <Button className="min-h-touch bg-luxury-gold text-black hover:bg-luxury-gold-light">
              Submit inquiry
            </Button>
            <div className="text-xs text-luxury-light/60">
              This is a frontend form right now; wire to Supabase/Twilio email/WhatsApp as needed.
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}

