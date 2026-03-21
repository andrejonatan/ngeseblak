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
  title: 'Blossom Cafe - Premium Multi-Cuisine Restaurant',
  description: 'Experience fine dining with our diverse menu featuring Pizza, Burgers, Pasta, Sushi, Indian cuisine and more. Order online or book a table today.',
  keywords: ['restaurant', 'fine dining', 'multi-cuisine', 'online ordering', 'table reservation', 'Blossom Cafe'],
  openGraph: {
    title: 'Blossom Cafe - Premium Multi-Cuisine Restaurant',
    description: 'Experience fine dining with our diverse menu featuring Pizza, Burgers, Pasta, Sushi, Indian cuisine and more.',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=1200&auto=format&fit=crop&q=80',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Blossom Cafe - Premium Multi-Cuisine Restaurant',
    description: 'Experience fine dining with our diverse menu',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=1200&auto=format&fit=crop&q=80',
      },
    ],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`}>
      <body suppressHydrationWarning className={`${inter.className} bg-luxury-dark text-luxury-light antialiased`}>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
