'use client';

import Link from 'next/link';
import { Clock, MapPin, QrCode } from 'lucide-react';

export function SiteFooter() {
  return (
    <footer
      id="lokasi"
      className="scroll-mt-20 border-t border-seblak-border bg-seblak-dark px-6 pt-10"
    >
      <div className="mx-auto w-full max-w-5xl">
        <div className="grid gap-8 pb-10 md:grid-cols-3">
          {/* Brand */}
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/logo.png"
                alt="Logo Nge-Seblak"
                className="h-10 w-10 rounded-full bg-white p-0.5 object-contain"
              />
              <span className="font-playfair text-2xl font-bold">
                Nge-<span className="text-seblak-amber">Seblak</span>
              </span>
            </div>
            <p className="text-sm text-seblak-light/75">
              Warung Seblak Ibu Mimin Aminah — Seblak kuah gurih pedas autentik
              dengan level kepedasan 0–5 dan 8 pilihan topping melimpah.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full border border-seblak-orange/40 bg-seblak-orange/10 px-3 py-1 text-[11px] font-medium text-seblak-warm">
              Pembayaran QRIS · Antrean Real-Time
            </div>
          </div>

          {/* Quick links */}
          <div className="space-y-3 text-sm">
            <div className="font-semibold text-seblak-light">
              Navigasi Cepat
            </div>
            <div className="grid gap-2">
              <Link
                className="text-seblak-light/75 transition hover:text-seblak-amber"
                href="/"
              >
                Beranda
              </Link>
              <Link
                className="text-seblak-light/75 transition hover:text-seblak-amber"
                href="/menu"
              >
                Katalog Menu Seblak
              </Link>
              <Link
                className="text-seblak-light/75 transition hover:text-seblak-amber"
                href="/orders"
              >
                Pesanan Saya &amp; Antrean
              </Link>
              <Link
                className="text-seblak-light/75 transition hover:text-seblak-amber"
                href="/checkout"
              >
                Checkout QRIS
              </Link>
            </div>
          </div>

          {/* Lokasi & Jam Operasional */}
          <div className="space-y-3 text-sm">
            <div className="font-semibold text-seblak-light">
              Warung Seblak Ibu Mimin Aminah
            </div>
            <div className="space-y-2.5 text-seblak-light/75">
              <div className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-seblak-amber" />
                <span>
                  Jl. H. Salim No. 45A RT.03/RW.10 Kelapa 2 Tugu, Cimanggis,
                  Depok
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 shrink-0 text-seblak-amber" />
                <span>Setiap hari, 10.00 – 21.00 WIB</span>
              </div>
              <div className="flex items-center gap-2">
                <QrCode className="h-4 w-4 shrink-0 text-seblak-amber" />
                <span>Pembayaran QRIS GoPay Merchant</span>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-seblak-border/70 py-4 text-xs text-seblak-light/60">
          <div className="flex flex-col items-center justify-between gap-2 sm:flex-row">
            <div>
              © {new Date().getFullYear()} Nge-Seblak — Warung Seblak Ibu Mimin
              Aminah.
            </div>
            <div>Sistem Pemesanan &amp; Manajemen UMKM</div>
          </div>
        </div>
      </div>
    </footer>
  );
}
