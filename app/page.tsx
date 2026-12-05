import Link from 'next/link';
import {
  ArrowRight,
  Clock,
  ExternalLink,
  Flame,
  Leaf,
  MapPin,
  MessageCircle,
  QrCode,
  ShieldCheck,
  Soup,
  Sparkles,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { formatRupiah } from '@/lib/format';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export const dynamic = 'force-dynamic';

const highlightMenus = [
  {
    name: 'Seblak Original',
    price: 'Rp 12.000',
    image: '/card-seblak-original.png',
    desc: 'Kerupuk seblak kenyal, makaroni, sayuran segar, dan kuah rempah kencur khas Ibu Mimin Aminah.',
    tag: 'Favorit Klasik',
  },
  {
    name: 'Seblak Mie',
    price: 'Rp 15.000',
    image: '/card-seblak-mie.png',
    desc: 'Paket original dipadukan dengan mie kuning lembut yang menyerap kuah pedas gurih.',
    tag: 'Porsi Kenyang',
  },
  {
    name: 'Seblak Ceker',
    price: 'Rp 17.000',
    image: '/card-seblak-ceker.png',
    desc: 'Ceker ayam empuk berbumbu meresap bersama kerupuk, makaroni, dan kuah seblak autentik.',
    tag: 'Best Seller',
  },
  {
    name: 'Seblak Komplit',
    price: 'Rp 20.000',
    image: '/card-seblak-komplit.png',
    desc: 'Perpaduan lengkap isian seblak spesial untuk pencinta kuah pedas gurih maksimal.',
    tag: 'Paling Lengkap',
  },
];

type ToppingCardItem = {
  id: string;
  name: string;
  price: number;
};

const FALLBACK_TOPPINGS: ToppingCardItem[] = [
  { id: 'fallback-sosis', name: 'Extra Sosis', price: 3000 },
  { id: 'fallback-dumpling', name: 'Dumpling', price: 4000 },
  { id: 'fallback-bakso', name: 'Bakso', price: 3000 },
  { id: 'fallback-telur', name: 'Telur', price: 4000 },
  { id: 'fallback-kwetiau', name: 'Kwetiau', price: 3000 },
  { id: 'fallback-enoki', name: 'Jamur Enoki', price: 4000 },
  { id: 'fallback-kerupuk', name: 'Kerupuk', price: 2000 },
  { id: 'fallback-makaroni', name: 'Extra Makaroni', price: 2000 },
];

const TOPPING_DESCRIPTIONS: Record<string, string> = {
  'extra sosis':
    'Potongan sosis gurih yang empuk dan meresap kuah pedas.',
  dumpling:
    'Dumpling kenyal dengan isian gurih favorit pelanggan.',
  bakso:
    'Irisan bakso sapi kenyal penambah nikmat di setiap suapan.',
  telur:
    'Tambahan telur orak-arik/rebus yang bikin kuah makin kental dan gurih.',
  kwetiau:
    'Mie pipih lembut dan kenyal yang cocok dipadu kuah kencur.',
  'jamur enoki':
    'Jamur enoki segar bertekstur renyah yang menyerap bumbu pedas.',
  kerupuk:
    'Ekstra porsi kerupuk seblak kenyal khas Warung Ibu Mimin.',
  'extra makaroni':
    'Tambahan makaroni lembut biar porsi makin mengenyangkan.',
};

const TOPPING_IMAGES: Record<string, string> = {
  'extra sosis': '/card-sosis.png',
  sosis: '/card-sosis.png',
  dumpling: '/card-dumpling.png',
  bakso: '/card-bakso.png',
  telur: '/card-telur.png',
  kwetiau: '/card-kwetiau.png',
  'jamur enoki': '/card-jamurenoki.png',
  enoki: '/card-jamurenoki.png',
  kerupuk: '/card-kerupuk.png',
  'extra makaroni': '/card-makaroni.png',
  makaroni: '/card-makaroni.png',
};

function getToppingImage(name: string): string | null {
  const key = name.trim().toLowerCase();
  return TOPPING_IMAGES[key] || null;
}

function getToppingDescription(name: string): string {
  const key = name.trim().toLowerCase();
  return (
    TOPPING_DESCRIPTIONS[key] ||
    'Topping pilihan yang dimasak hangat bersama kuah seblak pedas gurih.'
  );
}

async function getToppings(): Promise<ToppingCardItem[]> {
  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('toppings')
      .select('id, name, price')
      .eq('is_available', true)
      .order('price', { ascending: true });

    if (error || !data || data.length === 0) {
      return FALLBACK_TOPPINGS;
    }

    return data.map((t) => ({
      id: t.id,
      name: t.name,
      price: Number(t.price),
    }));
  } catch {
    return FALLBACK_TOPPINGS;
  }
}

export default async function HomePage() {
  const toppings = await getToppings();

  return (
    <div className="bg-seblak-dark text-seblak-light">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-seblak-border/70 px-6 py-10 lg:py-12">
        {/* Background Image */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/bg1.png"
            alt=""
            className="h-full w-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-seblak-dark/95 via-seblak-dark/80 to-seblak-dark/70" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(234,88,12,0.18),_transparent_55%)]" />
        </div>

        <div className="relative mx-auto grid w-full max-w-5xl items-center gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-seblak-orange/40 bg-seblak-orange/10 px-3.5 py-1.5 text-xs font-medium text-seblak-warm">
              <Flame className="h-3.5 w-3.5 text-seblak-amber" />
              Warung Seblak Ibu Mimin Aminah
            </div>

            <h1 className="mt-5 font-playfair text-4xl font-bold leading-tight tracking-tight text-seblak-light sm:text-5xl lg:text-6xl">
              Nge-<span className="text-seblak-amber">Seblak</span> Hangat,{' '}
              <span className="bg-gradient-to-r from-seblak-red to-seblak-amber bg-clip-text text-transparent">
                Pedasnya Pas di Hati
              </span>
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-seblak-light/75 sm:text-lg">
              Pesan seblak kuah kencur autentik tanpa perlu antre lama. Pilih
              paket favoritmu, atur level pedas 0–5, tambah topping sesuka hati,
              bayar via QRIS, dan pantau nomor antrean secara langsung.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link href="/menu">
                <Button className="min-h-touch w-full bg-gradient-to-r from-seblak-red to-seblak-orange px-7 py-6 text-base font-semibold text-white shadow-lg shadow-seblak-orange/25 hover:opacity-90 sm:w-auto">
                  Pesan Seblak Sekarang
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link href="/orders">
                <Button
                  variant="outline"
                  className="min-h-touch w-full border-seblak-border bg-seblak-card/80 px-6 py-6 text-base text-seblak-light hover:border-seblak-orange hover:text-seblak-amber sm:w-auto"
                >
                  Lihat Pesanan Saya
                </Button>
              </Link>
            </div>
          </div>

          {/* Right Highlight Card */}
          <Card className="border border-seblak-border bg-seblak-card/85 p-4 sm:p-5 shadow-2xl shadow-black/40 backdrop-blur">
            <div className="flex items-center justify-between border-b border-seblak-border pb-3">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-seblak-red to-seblak-orange text-white">
                  <Soup className="h-5 w-5" />
                </span>
                <div>
                  <div className="font-playfair text-base font-bold text-seblak-light">
                    Cara Pesan Mudah
                  </div>
                  <div className="text-xs text-seblak-light/60">
                    4 langkah cepat siap santap
                  </div>
                </div>
              </div>
              <span className="rounded-full bg-emerald-500/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-300">
                Buka
              </span>
            </div>

            <div className="mt-4 space-y-2.5">
              {[
                {
                  step: '01',
                  title: 'Pilih Paket & Level Pedas',
                  desc: 'Seblak Original, Mie, Ceker, atau Komplit dengan level 0–5.',
                  icon: Flame,
                },
                {
                  step: '02',
                  title: 'Tambah Topping Favorit',
                  desc: 'Sosis, Dumpling, Bakso, Telur, Kwetiau, Jamur Enoki, Kerupuk, Makaroni, plus catatan khusus.',
                  icon: Sparkles,
                },
                {
                  step: '03',
                  title: 'Bayar QRIS & Upload Bukti',
                  desc: 'Scan QRIS GoPay Merchant dan unggah screenshot pembayaran.',
                  icon: QrCode,
                },
                {
                  step: '04',
                  title: 'Pantau Antrean Real-Time',
                  desc: 'Dapatkan nomor antrean otomatis dan cek status masak langsung.',
                  icon: Clock,
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.step}
                    className="flex items-start gap-3 rounded-xl border border-seblak-border/70 bg-seblak-dark/50 p-2.5"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-seblak-orange/15 text-seblak-amber">
                      <Icon className="h-4 w-4" />
                    </span>
                    <div>
                      <div className="text-sm font-semibold text-seblak-light">
                        {item.step}. {item.title}
                      </div>
                      <p className="mt-0.5 text-xs text-seblak-light/65">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      </section>

      {/* Menu Preview Section */}
      <section className="relative overflow-hidden border-b border-seblak-border/60 px-6 py-10 lg:py-12">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/bg2.png"
            alt=""
            className="h-full w-full object-cover opacity-20"
          />
          <div className="absolute inset-0 bg-seblak-dark/80" />
        </div>
        <div className="relative mx-auto w-full max-w-5xl">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-playfair text-2xl font-bold text-seblak-light sm:text-3xl">
                4 Paket Andalan{' '}
                <span className="text-seblak-amber">Nge-Seblak</span>
              </h2>
              <p className="mt-1 text-sm text-seblak-light/70">
                Dimasak segar per pesanan dengan racikan bumbu khas Ibu Mimin
                Aminah.
              </p>
            </div>
            <Link href="/menu">
              <Button
                variant="outline"
                className="min-h-touch border-seblak-border bg-seblak-card/70 text-seblak-light hover:border-seblak-orange hover:text-seblak-amber"
              >
                Buka Halaman Menu
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {highlightMenus.map((item) => (
              <Card
                key={item.name}
                className="group flex h-full flex-col justify-between overflow-hidden border border-seblak-border bg-seblak-card/75 transition hover:border-seblak-orange"
              >
                <div className="flex flex-1 flex-col">
                  <div className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden bg-seblak-dark/90 p-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-contain transition duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-4 pb-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="whitespace-nowrap text-[11px] font-semibold text-seblak-warm">
                        {item.tag}
                      </span>
                      <span className="shrink-0 whitespace-nowrap text-sm font-bold text-seblak-amber">
                        {item.price}
                      </span>
                    </div>
                    <h3 className="mt-2.5 truncate whitespace-nowrap font-playfair text-lg font-bold text-seblak-light">
                      {item.name}
                    </h3>
                    <p className="mt-1.5 line-clamp-3 flex-1 text-xs leading-relaxed text-seblak-light/70 sm:text-sm">
                      {item.desc}
                    </p>
                  </div>
                </div>
                <div className="mt-auto p-4 pt-3">
                  <Link href="/menu" className="block">
                    <Button className="w-full bg-gradient-to-r from-seblak-red to-seblak-orange font-semibold text-white hover:opacity-90">
                      Pesan di Menu
                    </Button>
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Section: Pilihan Topping Tambahan */}
      <section className="relative overflow-hidden border-b border-seblak-border/60 px-6 py-10 lg:py-12">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/bg3.png"
            alt=""
            className="h-full w-full object-cover opacity-20"
          />
          <div className="absolute inset-0 bg-seblak-dark/80" />
        </div>
        <div className="relative mx-auto w-full max-w-5xl">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full border border-seblak-orange/35 bg-seblak-orange/10 px-3 py-1 text-xs font-medium text-seblak-warm">
                <Sparkles className="h-3.5 w-3.5" />
                Kustomisasi Sesuai Selera
              </div>
              <h2 className="mt-2 font-playfair text-2xl font-bold text-seblak-light sm:text-3xl">
                Pilihan{' '}
                <span className="text-seblak-amber">Topping Tambahan</span>
              </h2>
              <p className="mt-1 text-sm text-seblak-light/70">
                Tambahkan ekstra isian favorit untuk seporsi seblak yang lebih
                nikmat dan mengenyangkan.
              </p>
            </div>
            <Link href="/menu" className="hidden sm:block">
              <Button
                variant="outline"
                className="min-h-touch border-seblak-orange/50 bg-seblak-card/70 text-seblak-amber hover:border-seblak-orange hover:bg-seblak-orange/10"
              >
                Racik Seblakmu Sekarang
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3.5 lg:grid-cols-4">
            {toppings.map((t) => {
              const toppingImg = getToppingImage(t.name);
              return (
                <Card
                  key={t.id}
                  className="group flex h-full flex-col justify-between border border-white/10 bg-white/[0.03] p-4 backdrop-blur-sm transition hover:border-seblak-orange"
                >
                  <div className="flex flex-1 flex-col">
                    {toppingImg && (
                      <div className="mb-3 flex aspect-[4/3] w-full items-center justify-center overflow-hidden bg-transparent">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={toppingImg}
                          alt={t.name}
                          className="h-full w-full object-contain transition duration-300 group-hover:scale-105"
                        />
                      </div>
                    )}
                    <div className="flex flex-nowrap items-center justify-between gap-2">
                      <h3 className="min-w-0 truncate font-playfair text-sm font-semibold text-seblak-light sm:text-base">
                        {t.name}
                      </h3>
                      <Badge
                        variant="outline"
                        className="shrink-0 whitespace-nowrap border-seblak-orange/40 bg-seblak-orange/15 px-2 py-0.5 text-xs font-semibold text-seblak-amber"
                      >
                        +{formatRupiah(t.price)}
                      </Badge>
                    </div>
                    <p className="mt-2 flex-1 text-xs leading-relaxed text-seblak-light/70 sm:text-sm">
                      {getToppingDescription(t.name)}
                    </p>
                  </div>
                </Card>
              );
            })}
          </div>

          <div className="mt-6 flex justify-end sm:hidden">
            <Link href="/menu" className="w-full">
              <Button
                variant="outline"
                className="min-h-touch w-full border-seblak-orange/50 bg-seblak-card/70 text-seblak-amber hover:border-seblak-orange"
              >
                Racik Seblakmu Sekarang
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Section: Tentang Kami */}
      <section
        id="tentang-kami"
        className="relative scroll-mt-20 overflow-hidden px-6 py-10 lg:py-12"
      >
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/bg4.png"
            alt=""
            className="h-full w-full object-cover opacity-20"
          />
          <div className="absolute inset-0 bg-seblak-dark/85" />
        </div>
        <div className="relative mx-auto grid w-full max-w-5xl gap-8 lg:grid-cols-2 lg:items-start">
          {/* Kolom Kiri: Profil Warung */}
          <div className="space-y-5">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full border border-seblak-red/35 bg-seblak-red/10 px-3 py-1 text-xs font-medium text-seblak-warm">
                <Flame className="h-3.5 w-3.5" />
                Profil Warung
              </div>
              <h2 className="mt-3 font-playfair text-2xl font-bold text-seblak-light sm:text-3xl">
                Tentang{' '}
                <span className="text-seblak-amber">
                  Warung Seblak Ibu Mimin Aminah
                </span>
              </h2>
            </div>

            <p className="text-sm leading-relaxed text-seblak-light/80 sm:text-base">
              Berangkat dari kecintaan terhadap cita rasa rempah khas Sunda,
              Warung Seblak Ibu Mimin Aminah meracik bumbu kencur buatan sendiri
              yang selalu dimasak segar per pesanan. Setiap bahan baku dipilih
              fresh setiap hari dengan harga yang ramah di kantong mahasiswa dan
              pelajar. Kini kami hadir dengan sistem pemesanan digital dan
              antrean real-time agar pelanggan tidak perlu menunggu lama tanpa
              kepastian.
            </p>

            <div className="grid gap-3 sm:grid-cols-3">
              <Card className="border border-seblak-border bg-seblak-card/70 p-4">
                <Flame className="h-5 w-5 text-seblak-amber" />
                <div className="mt-2 text-sm font-semibold text-seblak-light">
                  Bumbu Kencur Asli
                </div>
                <p className="mt-1 text-xs text-seblak-light/65">
                  Racikan bumbu rumahan autentik dimasak hangat per porsi.
                </p>
              </Card>

              <Card className="border border-seblak-border bg-seblak-card/70 p-4">
                <Leaf className="h-5 w-5 text-emerald-400" />
                <div className="mt-2 text-sm font-semibold text-seblak-light">
                  Bahan Selalu Segar
                </div>
                <p className="mt-1 text-xs text-seblak-light/65">
                  Kerupuk, sayuran, ceker, dan topping dipastikan fresh tiap hari.
                </p>
              </Card>

              <Card className="border border-seblak-border bg-seblak-card/70 p-4">
                <ShieldCheck className="h-5 w-5 text-sky-400" />
                <div className="mt-2 text-sm font-semibold text-seblak-light">
                  Antrean Transparan &amp; Bayar QRIS
                </div>
                <p className="mt-1 text-xs text-seblak-light/65">
                  Nomor antrean otomatis &amp; status masak real-time dari HP.
                </p>
              </Card>
            </div>
          </div>

          {/* Kolom Kanan: Card Informasi Lokasi & Operasional */}
          <Card className="border border-seblak-orange/35 bg-seblak-card/85 p-6 shadow-xl shadow-black/30">
            <h3 className="font-playfair text-xl font-bold text-seblak-light">
              Informasi Lokasi &amp; Operasional
            </h3>
            <p className="mt-1 text-xs text-seblak-light/65">
              Kunjungi langsung warung kami atau pesan online sebelum datang.
            </p>

            <div className="mt-5 space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-seblak-amber" />
                <div>
                  <div className="font-semibold text-seblak-light">Alamat</div>
                  <p className="mt-0.5 text-seblak-light/75">
                    Jl. H. Salim No. 45A RT.03/RW.10, Kelapa 2 Tugu, Cimanggis,
                    Depok 16451.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-seblak-amber" />
                <div>
                  <div className="font-semibold text-seblak-light">
                    Jam Operasional
                  </div>
                  <p className="mt-0.5 text-seblak-light/75">
                    Setiap hari, 10.00 – 21.00 WIB{' '}
                    <span className="text-seblak-warm">
                      (Jam ramai sekitar pukul 15.00)
                    </span>
                    .
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MessageCircle className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                <div>
                  <div className="font-semibold text-seblak-light">
                    Kontak / WhatsApp
                  </div>
                  <a
                    href="https://wa.me/62882000491576"
                    target="_blank"
                    rel="noreferrer"
                    className="mt-0.5 inline-block text-emerald-300 hover:underline"
                  >
                    +62 882-0004-91576
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <QrCode className="mt-0.5 h-5 w-5 shrink-0 text-seblak-amber" />
                <div>
                  <div className="font-semibold text-seblak-light">
                    Pembayaran
                  </div>
                  <p className="mt-0.5 text-seblak-light/75">
                    Mendukung QRIS (GoPay, OVO, DANA, ShopeePay, Mobile Banking).
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
              <a
                href="https://www.google.com/maps/search/?api=1&query=Jl.+H.+Salim+No.+45A+RT.03%2FRW.10+Kelapa+2+Tugu+Cimanggis+Depok+16451"
                target="_blank"
                rel="noreferrer"
                className="flex-1"
              >
                <Button
                  type="button"
                  variant="outline"
                  className="min-h-touch w-full border-seblak-border bg-seblak-dark/70 text-seblak-light hover:border-seblak-orange hover:text-seblak-amber"
                >
                  <ExternalLink className="mr-2 h-4 w-4" />
                  Buka di Google Maps
                </Button>
              </a>
              <Link href="/menu" className="flex-1">
                <Button className="min-h-touch w-full bg-gradient-to-r from-seblak-red to-seblak-orange font-semibold text-white hover:opacity-90">
                  Pesan Sekarang
                </Button>
              </Link>
            </div>
          </Card>
        </div>
      </section>
    </div>
  );
}
