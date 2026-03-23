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

const BASE_URL = 'https://theblossomcafe.in';
const OG_IMAGE = 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=1200&auto=format&fit=crop&q=80';

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),

  title: {
    default: 'Blossom Cafe | 100% Veg Restaurant in Paonta Sahib | Pizza, Chinese, Burgers',
    template: '%s | Blossom Cafe Paonta Sahib',
  },

  description:
    'Blossom Cafe — Paonta Sahib\'s best 100% vegetarian multi-cuisine restaurant. Enjoy wood-fired pizzas, momos, burgers, pasta, Chinese, coffee & more. Order online or book a table. Open daily 9 AM–11 PM at Valmiky Chowk, Paonta Sahib, Himachal Pradesh.',

  keywords: [
    // Local SEO — most important
    'restaurant in Paonta Sahib',
    'cafe in Paonta Sahib',
    'veg restaurant Paonta Sahib',
    'vegetarian restaurant Paonta Sahib',
    'best restaurant Paonta Sahib',
    'food delivery Paonta Sahib',
    'pizza in Paonta Sahib',
    'momos in Paonta Sahib',
    'Chinese food Paonta Sahib',
    'cafe near me Paonta Sahib',
    'restaurant near Valmiky Chowk',
    'Himachal Pradesh restaurant',
    // Brand
    'Blossom Cafe',
    'Blossom Cafe Paonta Sahib',
    'Blossom Cafe menu',
    'Blossom Cafe online order',
    // Menu items people search
    'wood fired pizza Paonta Sahib',
    'paneer pizza Paonta Sahib',
    'veg momos Paonta Sahib',
    'burger Paonta Sahib',
    'pasta cafe Paonta Sahib',
    'coffee shop Paonta Sahib',
    'shake cafe Paonta Sahib',
    // General
    '100% veg restaurant',
    'pure veg restaurant',
    'multi cuisine restaurant',
    'table booking restaurant',
    'online food order Paonta Sahib',
  ],

  authors: [{ name: 'Blossom Cafe', url: BASE_URL }],
  creator: 'Blossom Cafe',
  publisher: 'Blossom Cafe',

  category: 'Restaurant',

  alternates: {
    canonical: BASE_URL,
  },

  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: BASE_URL,
    siteName: 'Blossom Cafe',
    title: 'Blossom Cafe | 100% Veg Restaurant in Paonta Sahib',
    description:
      'Best vegetarian multi-cuisine restaurant in Paonta Sahib, Himachal Pradesh. Pizza, Chinese, Burgers, Pasta, Coffee & more. Order online or book a table today!',
    images: [
      {
        url: OG_IMAGE,
        width: 1200,
        height: 630,
        alt: 'Blossom Cafe — Premium Veg Restaurant in Paonta Sahib',
      },
    ],
  },

  twitter: {
    card: 'summary_large_image',
    title: 'Blossom Cafe | 100% Veg Restaurant in Paonta Sahib',
    description:
      'Best vegetarian multi-cuisine restaurant in Paonta Sahib. Pizza, Chinese, Burgers, Coffee & more. Order online!',
    images: [OG_IMAGE],
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },

  verification: {
    // Add your Google Search Console verification code here when you get it
    // google: 'your-google-verification-code',
  },
};

// Local Business Structured Data for Google
const structuredData = {
  '@context': 'https://schema.org',
  '@type': 'Restaurant',
  name: 'Blossom Cafe',
  description:
    '100% vegetarian multi-cuisine restaurant in Paonta Sahib offering pizza, Chinese, burgers, pasta, coffee and more.',
  url: BASE_URL,
  telephone: '+918894254818',
  email: 'blossomcafe@email.com',
  image: OG_IMAGE,
  priceRange: '₹₹',
  servesCuisine: [
    'Pizza',
    'Chinese',
    'Burgers',
    'Pasta',
    'Indian',
    'Beverages',
    'Multi-Cuisine',
  ],
  hasMenu: `${BASE_URL}/menu`,
  acceptsReservations: true,
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Valmiky Chowk',
    addressLocality: 'Paonta Sahib',
    addressRegion: 'Himachal Pradesh',
    postalCode: '173025',
    addressCountry: 'IN',
  },
  geo: {
    '@type': 'GeoCoordinates',
    latitude: 30.4378987,
    longitude: 77.6199092,
  },
  openingHoursSpecification: [
    {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: [
        'Monday','Tuesday','Wednesday','Thursday',
        'Friday','Saturday','Sunday',
      ],
      opens: '09:00',
      closes: '23:00',
    },
  ],
  contactPoint: [
    {
      '@type': 'ContactPoint',
      telephone: '+918894254818',
      contactType: 'customer service',
    },
    {
      '@type': 'ContactPoint',
      telephone: '+918894644818',
      contactType: 'customer service',
    },
  ],
  sameAs: [],
  menu: `${BASE_URL}/menu`,
  currenciesAccepted: 'INR',
  paymentAccepted: 'Cash, Credit Card, Debit Card, UPI',
  amenityFeature: [
    { '@type': 'LocationFeatureSpecification', name: 'Vegetarian', value: true },
    { '@type': 'LocationFeatureSpecification', name: 'Online Ordering', value: true },
    { '@type': 'LocationFeatureSpecification', name: 'Table Reservation', value: true },
    { '@type': 'LocationFeatureSpecification', name: 'Takeaway', value: true },
    { '@type': 'LocationFeatureSpecification', name: 'Delivery', value: true },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`}>
      <head>
        {/* Structured Data for Google Local Business */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        {/* Geo tags for local SEO */}
        <meta name="geo.region" content="IN-HP" />
        <meta name="geo.placename" content="Paonta Sahib, Himachal Pradesh" />
        <meta name="geo.position" content="30.4378987;77.6199092" />
        <meta name="ICBM" content="30.4378987, 77.6199092" />
        {/* Mobile optimization */}
        <meta name="theme-color" content="#D4AF37" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="Blossom Cafe" />
        {/* Language */}
        <meta httpEquiv="content-language" content="en-IN" />
      </head>
      <body
        suppressHydrationWarning
        className={`${inter.className} bg-luxury-dark text-luxury-light antialiased`}
      >
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
