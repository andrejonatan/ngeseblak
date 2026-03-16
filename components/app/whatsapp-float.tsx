'use client';

import Link from 'next/link';
import { MessageCircle } from 'lucide-react';
import { motion } from 'framer-motion';

export function WhatsAppFloat() {
  const phone = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '919000000000';
  const text = encodeURIComponent('Hi Blossom Cafe! I have a question.');
  const href = `https://wa.me/${phone}?text=${text}`;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9, y: 8 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="fixed bottom-5 right-5 z-50"
    >
      <Link
        href={href}
        target="_blank"
        rel="noreferrer"
        className="flex min-h-touch items-center gap-2 rounded-full border border-luxury-gold bg-luxury-gray px-4 py-3 text-sm text-luxury-light shadow-lg shadow-black/40 hover:border-luxury-gold-light"
        aria-label="Chat on WhatsApp"
      >
        <MessageCircle className="h-4 w-4 text-luxury-gold" />
        <span className="hidden sm:inline">WhatsApp</span>
      </Link>
    </motion.div>
  );
}

