'use client';

import Image from 'next/image';
import Link from 'next/link';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';
import { Card } from '@/components/ui/card';
import { menuItemsSeed } from '@/lib/menu/data';
import { cn } from '@/lib/utils';

const featured = menuItemsSeed.filter((m) => m.featured).slice(0, 8);

function GoldHoverCard({ className, ...props }: React.ComponentProps<typeof Card>) {
  return (
    <Card
      className={cn(
        'border border-luxury-gray-light bg-luxury-gray/40 transition-colors hover:border-luxury-gold',
        className
      )}
      {...props}
    />
  );
}

export default function HomePage() {
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 600], [0, 140]);
  const opacity = useTransform(scrollY, [0, 300], [1, 0.6]);

  return (
    <div className="bg-luxury-dark">
      <section className="relative min-h-[calc(100dvh-5rem)] overflow-hidden px-4 pt-6">
        <motion.div
          style={{ y, opacity }}
          className="pointer-events-none absolute inset-0"
        >
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_10%,rgba(212,175,55,0.15),transparent_35%),radial-gradient(circle_at_80%_30%,rgba(232,212,146,0.10),transparent_40%)]" />
          <div className="absolute inset-0 opacity-40">
            <Image
              src="https://images.unsplash.com/photo-1529692236671-f1f6cf9683ba?auto=format&fit=crop&w=2400&q=70"
              alt="Blossom Cafe ambience"
              fill
              priority
              className="object-cover"
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/70 to-luxury-dark" />
        </motion.div>

        <div className="relative mx-auto flex w-full max-w-6xl flex-col gap-10 pb-16 pt-10">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-xl"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-luxury-gold/40 bg-black/30 px-4 py-2 text-xs text-luxury-light/90 backdrop-blur">
              <Star className="h-3.5 w-3.5 text-luxury-gold" />
              Premium multi-cuisine dining experience
            </div>

            <h1 className="mt-4 text-4xl leading-tight tracking-tight sm:text-5xl">
              A modern luxury table for every mood.
            </h1>
            <p className="mt-4 text-base text-luxury-light/80">
              Discover signature flavours — curated plates, warm ambience, and
              gold-accent moments. Order online or book a table in seconds.
            </p>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link href="/order">
                <Button className="min-h-touch w-full bg-luxury-gold text-black hover:bg-luxury-gold-light sm:w-auto">
                  Order online <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link href="/reservation">
                <Button
                  variant="outline"
                  className="min-h-touch w-full border-luxury-gold/50 bg-black/20 text-luxury-light hover:border-luxury-gold sm:w-auto"
                >
                  Book a table
                </Button>
              </Link>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.1 }}
            className="grid gap-3 sm:grid-cols-3"
          >
            {[
              { kpi: '25+', label: 'Signature dishes' },
              { kpi: '4.8', label: 'Average rating' },
              { kpi: '12 min', label: 'Avg. pickup ready' },
            ].map((s) => (
              <GoldHoverCard key={s.label} className="p-4">
                <div className="text-2xl font-semibold text-luxury-gold">{s.kpi}</div>
                <div className="mt-1 text-sm text-luxury-light/75">{s.label}</div>
              </GoldHoverCard>
            ))}
          </motion.div>
        </div>
      </section>

      <section className="px-4 py-14">
        <div className="mx-auto w-full max-w-6xl">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5 }}
            className="flex items-end justify-between gap-4"
          >
            <div>
              <h2 className="text-2xl sm:text-3xl">Featured dishes</h2>
              <p className="mt-1 text-sm text-luxury-light/75">
                Crowd-favourites with Blossom’s gold touch.
              </p>
            </div>
            <Link href="/menu" className="hidden sm:block">
              <Button
                variant="outline"
                className="min-h-touch border-luxury-gray-light bg-luxury-gray/40 hover:border-luxury-gold"
              >
                Explore menu
              </Button>
            </Link>
          </motion.div>

          <div className="mt-6">
            <Carousel opts={{ align: 'start' }} className="w-full">
              <CarouselContent>
                {featured.map((item) => (
                  <CarouselItem key={item.id} className="basis-[86%] sm:basis-1/2 lg:basis-1/3">
                    <GoldHoverCard className="overflow-hidden">
                      <div className="relative h-44 w-full">
                        <Image
                          src={item.imageUrl || ''}
                          alt={item.name}
                          fill
                          className="object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                        <div className="absolute bottom-3 left-3 right-3">
                          <div className="flex items-center justify-between gap-3">
                            <div className="text-base font-semibold">{item.name}</div>
                            <div className="text-sm font-medium text-luxury-gold">₹{item.price}</div>
                          </div>
                          <div className="mt-1 line-clamp-2 text-xs text-luxury-light/80">
                            {item.description}
                          </div>
                        </div>
                      </div>
                      <div className="p-4">
                        <Link href="/order">
                          <Button className="min-h-touch w-full bg-luxury-gold text-black hover:bg-luxury-gold-light">
                            Order now
                          </Button>
                        </Link>
                      </div>
                    </GoldHoverCard>
                  </CarouselItem>
                ))}
              </CarouselContent>
              <div className="mt-4 flex items-center justify-between">
                <CarouselPrevious className="static translate-y-0 border-luxury-gray-light bg-luxury-gray/40 text-luxury-light hover:border-luxury-gold" />
                <CarouselNext className="static translate-y-0 border-luxury-gray-light bg-luxury-gray/40 text-luxury-light hover:border-luxury-gold" />
              </div>
            </Carousel>
          </div>
        </div>
      </section>

      <section className="px-4 py-14">
        <div className="mx-auto grid w-full max-w-6xl gap-6 md:grid-cols-2">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5 }}
            className="space-y-4"
          >
            <h2 className="text-2xl sm:text-3xl">About Blossom Cafe</h2>
            <p className="text-sm leading-relaxed text-luxury-light/80">
              Blossom Cafe blends comfort and celebration — handcrafted recipes,
              world flavours, and an ambience that feels premium yet personal.
            </p>
            <div className="grid grid-cols-3 gap-3">
              {[
                { kpi: '7', label: 'Cuisine styles' },
                { kpi: '60+', label: 'Menu items' },
                { kpi: '150+', label: 'Seats' },
              ].map((s) => (
                <GoldHoverCard key={s.label} className="p-4 text-center">
                  <div className="text-xl font-semibold text-luxury-gold">{s.kpi}</div>
                  <div className="mt-1 text-xs text-luxury-light/70">{s.label}</div>
                </GoldHoverCard>
              ))}
            </div>
            <Link href="/about">
              <Button
                variant="outline"
                className="min-h-touch w-full border-luxury-gray-light bg-luxury-gray/40 hover:border-luxury-gold sm:w-auto"
              >
                Our story
              </Button>
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55 }}
            className="grid gap-3 sm:grid-cols-2"
          >
            {[
              'https://images.unsplash.com/photo-1525268323446-0505b6fe7778?auto=format&fit=crop&w=1200&q=70',
              'https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=1200&q=70',
              'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1200&q=70',
              'https://images.unsplash.com/photo-1532634896-26909d0d4b3d?auto=format&fit=crop&w=1200&q=70',
            ].map((src) => (
              <div key={src} className="relative h-40 overflow-hidden rounded-2xl border border-luxury-gray-light">
                <Image src={src} alt="Gallery" fill className="object-cover" />
                <div className="absolute inset-0 transition-colors hover:inset-0 hover:bg-black/10" />
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      <section className="px-4 py-14">
        <div className="mx-auto w-full max-w-6xl">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="text-2xl sm:text-3xl">Testimonials</h2>
            <p className="mt-1 text-sm text-luxury-light/75">
              Real words from real diners.
            </p>
          </motion.div>

          <div className="mt-6 grid gap-3 md:grid-cols-3">
            {[
              {
                name: 'Aarav',
                quote:
                  'The ambience is premium and the food is consistently amazing. Their signature pizza is a must.',
              },
              {
                name: 'Meera',
                quote:
                  'Quick pickup, beautiful packaging, and flavours that feel truly curated.',
              },
              {
                name: 'Kabir',
                quote:
                  'Perfect place for celebrations. Gold accents everywhere, and the desserts are unreal.',
              },
            ].map((t) => (
              <GoldHoverCard key={t.name} className="p-5">
                <div className="text-sm text-luxury-light/85">“{t.quote}”</div>
                <div className="mt-4 text-xs font-medium text-luxury-gold">— {t.name}</div>
              </GoldHoverCard>
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 pb-16 pt-2">
        <div className="mx-auto w-full max-w-6xl">
          <div className="flex flex-col items-stretch justify-between gap-3 rounded-3xl border border-luxury-gray-light bg-luxury-gray/40 p-6 sm:flex-row sm:items-center">
            <div>
              <div className="text-lg font-semibold">Ready to order?</div>
              <div className="mt-1 text-sm text-luxury-light/75">
                Get your favourites delivered or ready for pickup.
              </div>
            </div>
            <Link href="/order">
              <Button className="min-h-touch w-full bg-luxury-gold text-black hover:bg-luxury-gold-light sm:w-auto">
                Start an order
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
