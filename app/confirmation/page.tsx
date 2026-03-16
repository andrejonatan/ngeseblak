'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

export default function ConfirmationPage() {
  const params = useSearchParams();
  const orderNumber = params.get('orderNumber') || 'BC0000000000';

  return (
    <div className="px-4 pb-16">
      <div className="mx-auto w-full max-w-3xl pt-10">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
          <h1 className="text-3xl sm:text-4xl">Order confirmed</h1>
          <p className="mt-2 text-sm text-luxury-light/75">
            Thank you for choosing Blossom Cafe.
          </p>
        </motion.div>

        <Card className="mt-6 border border-luxury-gray-light bg-luxury-gray/40 p-6">
          <div className="text-sm text-luxury-light/75">Your order number</div>
          <div className="mt-2 text-2xl font-semibold text-luxury-gold">{orderNumber}</div>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <Link href={`/track/${encodeURIComponent(orderNumber)}`} className="w-full sm:w-auto">
              <Button className="min-h-touch w-full bg-luxury-gold text-black hover:bg-luxury-gold-light">
                Track order
              </Button>
            </Link>
            <Link href="/menu" className="w-full sm:w-auto">
              <Button
                variant="outline"
                className="min-h-touch w-full border-luxury-gray-light bg-luxury-dark/30 hover:border-luxury-gold"
              >
                Back to menu
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}

