'use client';
import { useSiteSettings } from '@/lib/hooks/use-site-settings';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

export default function ContactPage() {
  const settings = useSiteSettings();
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
                <Link
                  href={"https://wa.me/" + settings.whatsapp.replace(/[^0-9]/g, "")}
                  target="_blank"
                  rel="noreferrer"
                  className="font-medium text-luxury-gold hover:underline"
                >
                  +91 8894254818
                </Link>
              </div>
              <div>
                Email:{' '}
                <Link
                  href="mailto:blossomcafe@email.com"
                  className="font-medium text-luxury-gold hover:underline"
                >
                  blossomcafe@email.com
                </Link>
              </div>
            </div>
            <div className="mt-4 flex gap-2">
              <Link href={"tel:" + settings.phone1.replace(/\s/g, "")} className="w-full">
                <Button
                  variant="outline"
                  className="min-h-touch w-full border-luxury-gray-light bg-luxury-dark/30 hover:border-luxury-gold"
                >
                  Call
                </Button>
              </Link>
              <Link
                href={"https://wa.me/" + settings.whatsapp.replace(/[^0-9]/g, "")}
                target="_blank"
                rel="noreferrer"
                className="w-full"
              >
                <Button className="min-h-touch w-full bg-luxury-gold text-black hover:bg-luxury-gold-light">
                  WhatsApp
                </Button>
              </Link>
            </div>
          </Card>

            <Card className="border border-luxury-gray-light bg-luxury-gray/40 p-2">
              <button
                type="button"
                onClick={() =>
                  window.open(
                    'https://www.google.com/maps/place/Blossom+Cafe/@30.4378987,77.6199092,20z',
                    '_blank'
                  )
                }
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
    </div>
  );
}

