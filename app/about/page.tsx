'use client';

import type { Metadata } from 'next';

import Image from 'next/image';
import { motion } from 'framer-motion';
import { Card } from '@/components/ui/card';

export const metadata = {
  title: 'About Us | Blossom Cafe Story',
  description: 'Blossom Cafe is Paonta Sahib\'s favourite 100% vegetarian multi-cuisine restaurant. Founded in 2025 at Valmiky Chowk, we serve over 100 dishes with love.',
  openGraph: {
    title: 'About Us | Blossom Cafe Story | Blossom Cafe',
    description: 'Blossom Cafe is Paonta Sahib\'s favourite 100% vegetarian multi-cuisine restaurant. Founded in 2025 at Valmiky Chowk, we serve over 100 dishes with love.',
    url: 'https://blossomcafe.in/about',
    siteName: 'Blossom Cafe',
    locale: 'en_IN',
    type: 'website',
  },
  alternates: {
    canonical: 'https://blossomcafe.in/about',
  },
};



export default function AboutPage() {
  return (
    <div className="px-4 pb-16">
      <div className="mx-auto w-full max-w-6xl pt-6">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
          <h1 className="text-3xl sm:text-4xl">Our story</h1>
          <p className="mt-2 text-sm text-luxury-light/75">
            Blossom Cafe is Paonta Sahib&apos;s premium 100% vegetarian multi-cuisine cafe.
          </p>
        </motion.div>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <Card className="border border-luxury-gray-light bg-luxury-gray/40 p-6">
            <h2 className="text-2xl">A premium, personal experience</h2>
            <p className="mt-3 text-sm leading-relaxed text-luxury-light/80">
              Blossom Cafe is Paonta Sahib&apos;s premium 100% vegetarian multi-cuisine cafe. From
              wood-fired pizzas to authentic Chinese, refreshing beverages to indulgent desserts,
              every dish is crafted with love and the finest ingredients.
            </p>
            <div className="mt-6 grid grid-cols-4 gap-3">
              {[
                { kpi: '100+', label: 'Menu Items' },
                { kpi: '8', label: 'Tables' },
                { kpi: '2025', label: 'Founded' },
                { kpi: '7', label: 'Days Open' },
              ].map((s) => (
                <Card
                  key={s.label}
                  className="border border-luxury-gray-light bg-luxury-dark/20 p-4 text-center transition-colors hover:border-luxury-gold"
                >
                  <div className="text-xl font-semibold text-luxury-gold">{s.kpi}</div>
                  <div className="mt-1 text-xs text-luxury-light/70">{s.label}</div>
                </Card>
              ))}
            </div>
          </Card>

          <div className="grid gap-3 sm:grid-cols-2">
            {[
              'https://images.unsplash.com/photo-1541544181074-e07ce70d4f08?auto=format&fit=crop&w=1200&q=70',
              'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=70',
              'https://images.unsplash.com/photo-1544148103-0773bf10d330?auto=format&fit=crop&w=1200&q=70',
              'https://images.unsplash.com/photo-1525097487452-6278ff080c31?auto=format&fit=crop&w=1200&q=70',
            ].map((src) => (
              <div key={src} className="relative h-44 overflow-hidden rounded-2xl border border-luxury-gray-light">
                <Image src={src} alt="Blossom gallery" fill className="object-cover" />
                <div className="absolute inset-0 transition-colors hover:bg-black/10" />
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6">
          <Card className="border border-luxury-gray-light bg-luxury-gray/40 p-6">
            <h2 className="text-2xl">Team</h2>
            <p className="mt-2 text-sm text-luxury-light/75">
              A kitchen-led culture with hospitality at the centre.
            </p>
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              {[
                { name: 'Rekha Gupta', role: 'Head Chef' },
                { name: 'Vishal Gupta', role: 'Restaurant Manager' },
                { name: 'Mohit Gupta', role: 'Pastry Lead' },
              ].map((t) => (
                <Card key={t.name} className="border border-luxury-gray-light bg-luxury-dark/20 p-4 transition-colors hover:border-luxury-gold">
                  <div className="text-base font-semibold">{t.name}</div>
                  <div className="mt-1 text-sm text-luxury-gold">{t.role}</div>
                </Card>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

