import './globals.css';
import type { Metadata } from 'next';
import { Inter, Playfair_Display } from 'next/font/google';
import { AppShell } from '@/components/app/app-shell';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  display: 'swap',
});

export const metadata: Metadata = {
  icons: {
    icon: '/favicon.ico',
    apple: '/logo.png',
  },
  title: {
    default: 'Nge-Seblak | Warung Seblak Ibu Mimin Aminah',
    template: '%s | Nge-Seblak',
  },
  description:
    'Nge-Seblak — Pesan seblak favorit dari Warung Seblak Ibu Mimin Aminah secara online. Pilih paket, atur level pedas 0–5, tambah topping, bayar via QRIS, dan pantau antrean real-time.',
  keywords: [
    'Nge-Seblak',
    'Warung Seblak Ibu Mimin Aminah',
    'seblak online',
    'pesan seblak',
    'seblak pedas',
    'seblak ceker',
    'seblak mie',
    'QRIS seblak',
  ],
  authors: [{ name: 'Nge-Seblak' }],
  creator: 'Warung Seblak Ibu Mimin Aminah',
  publisher: 'Nge-Seblak',
  category: 'Food & Beverage',
  openGraph: {
    type: 'website',
    locale: 'id_ID',
    siteName: 'Nge-Seblak',
    title: 'Nge-Seblak | Warung Seblak Ibu Mimin Aminah',
    description:
      'Pesan seblak autentik dengan level pedas & topping pilihan, bayar QRIS, dan pantau nomor antrean secara real-time.',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" className={`${inter.variable} ${playfair.variable} scroll-smooth`}>
      <head>
        <meta name="theme-color" content="#EA580C" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="Nge-Seblak" />
      </head>
      <body
        suppressHydrationWarning
        className={`${inter.className} bg-seblak-dark text-seblak-light antialiased`}
      >
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
