'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Bike, ShoppingBag, UtensilsCrossed, CheckCircle } from 'lucide-react';

export default function ConfirmationPage() {
  const params = useSearchParams();
  const orderNumber = params.get('orderNumber') || 'BC0000000000';
  const orderType = params.get('orderType') || 'delivery';

  const typeConfig: Record<string, { icon: React.ReactNode; title: string; message: string; eta: string; showTrack: boolean }> = {
    delivery: {
      icon: <Bike className="h-8 w-8 text-luxury-gold" />,
      title: 'Your order is on the way!',
      message: 'Your order has been placed and is being prepared. Our delivery partner will bring it to your doorstep.',
      eta: '⏱ Estimated delivery time: 15–20 minutes',
      showTrack: true,
    },
    takeaway: {
      icon: <ShoppingBag className="h-8 w-8 text-luxury-gold" />,
      title: 'Order confirmed — Come pick it up!',
      message: 'Your order has been placed. You can collect it from Blossom Cafe in 20–25 minutes. Please show your order ID at the counter.',
      eta: '⏱ Ready for pickup in: 20–25 minutes',
      showTrack: false,
    },
    'dine-in': {
      icon: <UtensilsCrossed className="h-8 w-8 text-luxury-gold" />,
      title: 'Order placed — Please be seated!',
      message: 'Your order is being prepared. Our team will serve you at your table shortly. Please wait for your turn.',
      eta: '⏱ Your order is being prepared — wait for your turn',
      showTrack: false,
    },
  };

  const config = typeConfig[orderType] ?? {
    icon: <CheckCircle className="h-8 w-8 text-luxury-gold" />,
    title: 'Order confirmed!',
    message: 'Your order has been placed successfully.',
    eta: '',
    showTrack: true,
  };

  return (
    <div className="px-4 pb-16">
      <div className="mx-auto w-full max-w-3xl pt-10">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
          <h1 className="text-3xl sm:text-4xl">Order confirmed</h1>
          <p className="mt-2 text-sm text-luxury-light/75">Thank you for choosing Blossom Cafe.</p>
        </motion.div>

        <Card className="mt-6 border border-luxury-gray-light bg-luxury-gray/40 p-6">
          <div className="flex items-center gap-4">
            {config.icon}
            <div>
              <div className="text-lg font-semibold text-luxury-gold">{config.title}</div>
              <div className="mt-1 text-sm text-luxury-light/75">{config.message}</div>
            </div>
          </div>

          {config.eta && (
            <div className="mt-4 rounded-xl border border-luxury-gold/30 bg-luxury-gold/10 px-4 py-3 text-sm text-luxury-gold">
              {config.eta}
            </div>
          )}

          <div className="mt-4 border-t border-luxury-gray-light pt-4">
            <div className="text-sm text-luxury-light/75">Your order number</div>
            <div className="mt-1 text-2xl font-semibold text-luxury-gold">{orderNumber}</div>
            <div className="mt-1 text-xs text-luxury-light/60">Please keep this order ID for reference.</div>
          </div>

          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            {config.showTrack && (
              <Link href={`/track/${encodeURIComponent(orderNumber)}`} className="w-full sm:w-auto">
                <Button className="min-h-touch w-full bg-luxury-gold text-black hover:bg-luxury-gold-light">
                  Track order
                </Button>
              </Link>
            )}
            <Link href="/menu" className="w-full sm:w-auto">
              <Button variant="outline" className="min-h-touch w-full border-luxury-gray-light bg-luxury-dark/30 hover:border-luxury-gold">
                Back to menu
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}
