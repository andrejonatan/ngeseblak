'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

export default function ContactPage() {
  return (
    <div className="px-4 pb-16">
      <div className="mx-auto w-full max-w-6xl pt-6">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
          <h1 className="text-3xl sm:text-4xl">Contact</h1>
          <p className="mt-2 text-sm text-luxury-light/75">
            Questions, feedback, or catering? We’re here.
          </p>
        </motion.div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_420px]">
          <Card className="border border-luxury-gray-light bg-luxury-gray/40 p-6">
            <div className="text-sm font-semibold">Send a message</div>
            <form className="mt-4 grid gap-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                  <Label>Name</Label>
                  <Input className="min-h-touch border-luxury-gray-light bg-luxury-dark/40 text-luxury-light" />
                </div>
                <div className="grid gap-2">
                  <Label>Phone</Label>
                  <Input className="min-h-touch border-luxury-gray-light bg-luxury-dark/40 text-luxury-light" />
                </div>
              </div>
              <div className="grid gap-2">
                <Label>Email</Label>
                <Input type="email" className="min-h-touch border-luxury-gray-light bg-luxury-dark/40 text-luxury-light" />
              </div>
              <div className="grid gap-2">
                <Label>Message</Label>
                <Textarea className="min-h-touch border-luxury-gray-light bg-luxury-dark/40 text-luxury-light" />
              </div>
              <Button className="min-h-touch bg-luxury-gold text-black hover:bg-luxury-gold-light">
                Submit
              </Button>
            </form>
          </Card>

          <div className="space-y-3">
            <Card className="border border-luxury-gray-light bg-luxury-gray/40 p-6">
              <div className="text-sm font-semibold">Call / WhatsApp</div>
              <div className="mt-3 space-y-2 text-sm text-luxury-light/80">
                <div>Phone: +91 90000 00000</div>
                <div>WhatsApp: +91 90000 00000</div>
              </div>
              <div className="mt-4 flex gap-2">
                <Link href="tel:+919000000000" className="w-full">
                  <Button variant="outline" className="min-h-touch w-full border-luxury-gray-light bg-luxury-dark/30 hover:border-luxury-gold">
                    Call
                  </Button>
                </Link>
                <Link href="https://wa.me/919000000000" target="_blank" rel="noreferrer" className="w-full">
                  <Button className="min-h-touch w-full bg-luxury-gold text-black hover:bg-luxury-gold-light">
                    WhatsApp
                  </Button>
                </Link>
              </div>
            </Card>

            <Card className="border border-luxury-gray-light bg-luxury-gray/40 p-2">
              <div className="relative overflow-hidden rounded-2xl border border-luxury-gray-light">
                <iframe
                  title="Blossom Cafe map"
                  className="h-72 w-full"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  src="https://www.google.com/maps?q=Blossom%20Cafe&output=embed"
                />
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

