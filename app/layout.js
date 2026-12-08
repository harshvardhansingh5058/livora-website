import { Playfair_Display, Inter } from 'next/font/google';
import '@/lib/fontawesome';
import './globals.css';
import Providers from '@/components/Providers';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  weight: ['400', '500', '600', '700'],
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  weight: ['400', '500', '600', '700'],
  display: 'swap',
});

const SITE_NAME = process.env.NEXT_PUBLIC_SITE_NAME || 'Livora';

export const metadata = {
  title: {
    default: `${SITE_NAME} — Curated Furniture Catalogue`,
    template: `%s | ${SITE_NAME}`,
  },
  description:
    'Discover handcrafted wooden furniture, sofas, tables, and living room essentials at Livora.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${playfair.variable} ${inter.variable}`}>
      <body suppressHydrationWarning className="min-h-screen flex flex-col bg-cream text-navy font-sans antialiased">
        <Providers>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
