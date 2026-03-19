'use client';
import { useCafeStatus } from '@/lib/hooks/use-cafe-status';
import { useUserInfo } from '@/lib/hooks/use-user-info';

import Image from 'next/image';
import Link from 'next/link';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, Star, Pizza, Coffee, UtensilsCrossed, GlassWater } from 'lucide-react';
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
  const cafeOpen = useCafeStatus();
  const { userInfo, clearInfo } = useUserInfo();
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 600], [0, 140]);
  const bgY = useTransform(scrollY, [0, 600], [0, 80]);
  const opacity = useTransform(scrollY, [0, 300], [1, 0.9]);

  return (
    <div suppressHydrationWarning><div className="bg-luxury-dark">
      <section className="relative min-h-[calc(100dvh-5rem)] overflow-hidden px-4 pt-6">
        <motion.div
          style={{ y: bgY, opacity }}
          className="pointer-events-none absolute inset-0"
        >
          <Image
            src="https://images.unsplash.com/photo-1513104890138-7c749659a591?w=1920&q=80"
            alt="Fresh pizza baking at Blossom Cafe"
            fill
            priority
            className="object-cover"
          />
          <div className="absolute inset-0 bg-black/60" />
          <motion.div
            aria-hidden
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.9 }}
            transition={{ duration: 1 }}
          >
            <motion.div
              className="absolute -left-10 top-16 h-28 w-28 rounded-full border border-luxury-gold/25 bg-luxury-gray/30"
              animate={{ y: [0, -12, 0] }}
              transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
            />
            <motion.div
              className="absolute bottom-16 right-12 flex h-16 w-16 items-center justify-center rounded-full border border-luxury-gold/35 bg-black/40 text-luxury-gold"
              animate={{ y: [-6, 8, -6] }}
              transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
            >
              <Coffee className="h-6 w-6" />
            </motion.div>
          </motion.div>
        </motion.div>

        <div className="relative mx-auto flex w-full max-w-6xl flex-col gap-10 pb-16 pt-10">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-xl"
          >
            <div className="mb-3 flex items-center gap-2">
              {cafeOpen !== null && (
                <div className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs backdrop-blur font-medium ${cafeOpen ? 'border-emerald-500/40 bg-black/40 text-emerald-200' : 'border-red-500/40 bg-black/40 text-red-300'}`}>
                  <span className="relative flex h-2 w-2">
                    {cafeOpen && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />}
                    <span className={`relative inline-flex h-2 w-2 rounded-full ${cafeOpen ? 'bg-emerald-400' : 'bg-red-400'}`} />
                  </span>
                  {cafeOpen ? 'We are Open' : 'Currently Closed'}
                </div>
              )}
            </div>
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/40 bg-black/40 px-4 py-2 text-xs text-emerald-200 backdrop-blur">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              100% Pure Vegetarian · Dine-in & Takeaway
            </div>

            <h1 className="mt-4 font-playfair text-[2.75rem] leading-tight tracking-tight text-luxury-gold sm:text-5xl md:text-6xl lg:text-[5.5rem]">
              Blossom Cafe
            </h1>
            <p className="mt-3 text-sm font-medium uppercase tracking-[0.25em] text-luxury-light/70 sm:text-xs">
              Pure Vegetarian • Multi-Cuisine Experience
            </p>
            <p className="mt-4 text-base text-luxury-light/80">
              Blossom Cafe is Paonta Sahib&apos;s premium 100% vegetarian multi-cuisine cafe. From
              wood-fired pizzas to authentic Chinese, refreshing beverages to indulgent desserts,
              every dish is crafted with love.
            </p>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              {userInfo.name || userInfo.phone ? (
                <button
                  onClick={clearInfo}
                  className="inline-flex items-center gap-2 rounded-full border border-red-500/30 bg-black/30 px-4 py-2 text-xs text-red-400 hover:border-red-500/60 hover:bg-red-500/10 transition-all w-fit"
                >
                  👤 {userInfo.name || userInfo.phone} · Sign out
                </button>
              ) : null}
              <Link href="/order">
                <Button className="min-h-touch w-full bg-luxury-gold text-black hover:bg-luxury-gold-light sm:w-auto">
                  Order takeaway <ArrowRight className="ml-2 h-4 w-4" />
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
              <Link href="/menu">
                <Button
                  variant="ghost"
                  className="min-h-touch w-full border border-transparent bg-transparent text-luxury-light hover:border-luxury-gold/60 hover:bg-luxury-gray/30 sm:w-auto"
                >
                  View full menu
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
              { kpi: '100+', label: 'Menu items' },
              { kpi: '8', label: 'Tables (indoor)' },
              { kpi: '2025', label: 'Est. Paonta Sahib · Open 7 days' },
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
              <h2 className="text-2xl sm:text-3xl">Featured categories</h2>
              <p className="mt-1 text-sm text-luxury-light/75">
                Explore our most-loved sections from the 100% vegetarian menu.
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
                {[
                  {
                    id: 'feat-pizza',
                    icon: <Pizza className="h-8 w-8 text-luxury-gold" />,
                    label: 'Pizza',
                    description: 'From classic Margherita to Tandoori Paneer and loaded veg specials.',
                    items: '16+ items',
                  },
                  {
                    id: 'feat-burger',
                    icon: <UtensilsCrossed className="h-8 w-8 text-luxury-gold" />,
                    label: 'Burger',
                    description: 'Stacked veg patties, paneer specials, and indulgent Maharaja burgers.',
                    items: '6+ items',
                  },
                  {
                    id: 'feat-chinese',
                    icon: <GlassWater className="h-8 w-8 text-luxury-gold" />,
                    label: 'Chinese',
                    description: 'Momos, Manchurian, noodles, and crunchy Honey Chilli Potato.',
                    items: '13+ items',
                  },
                  {
                    id: 'feat-beverages',
                    icon: <Coffee className="h-8 w-8 text-luxury-gold" />,
                    label: 'Beverages & Shakes',
                    description: 'Signature coffees, mocktails, shakes, lassi, and kullar chai.',
                    items: '20+ items',
                  },
                ].map((card) => (
                  <CarouselItem key={card.id} className="basis-[86%] sm:basis-1/2 lg:basis-1/3">
                    <GoldHoverCard className="flex h-full flex-col justify-between overflow-hidden p-5">
                      <div>
                        <div className="flex items-center gap-3">
                          <div className="flex h-11 w-11 items-center justify-center rounded-full border border-luxury-gold/40 bg-black/40">
                            {card.icon}
                          </div>
                          <div>
                            <div className="text-base font-semibold">{card.label}</div>
                            <div className="text-xs text-luxury-light/70">{card.items}</div>
                          </div>
                        </div>
                        <p className="mt-3 text-sm text-luxury-light/80">{card.description}</p>
                      </div>
                      <div className="mt-4">
                        <Link href="/menu">
                          <Button className="min-h-touch w-full bg-luxury-gold text-black hover:bg-luxury-gold-light">
                            Explore {card.label.toLowerCase()}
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
              Blossom Cafe is a 100% vegetarian, family-friendly cafe founded in 2025 at Valmiky Chowk,
              Paonta Sahib. We bring together wood-fired pizzas, loaded burgers, Chinese favourites,
              coffees, shakes, and kullar chai — all in a cozy, gold-accented space.
            </p>
            <div className="grid grid-cols-3 gap-3">
              {[
                { kpi: '100+', label: 'Menu items' },
                { kpi: '8', label: 'Tables (indoor)' },
                { kpi: '2025', label: 'Est. in Paonta Sahib' },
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
                Get your favourites freshly prepared for takeaway or dine-in.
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
  </div>
  );
}
