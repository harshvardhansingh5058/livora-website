import { Playfair_Display, Roboto } from 'next/font/google';
import '@/lib/fontawesome';
import './globals.css';
import Providers from '@/components/Providers';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import Intro from '@/components/Intro';
import DockedCartShell from '@/components/cart/DockedCartShell';

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  weight: ['700'],
  display: 'swap',
});

const roboto = Roboto({
  subsets: ['latin'],
  variable: '--font-roboto',
  weight: ['400', '500', '700'],
  display: 'swap',
});

const SITE_NAME = process.env.NEXT_PUBLIC_SITE_NAME || 'Livora';
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3001';

let metadataBase;
try {
  metadataBase = new URL(SITE_URL);
} catch {
  metadataBase = new URL('http://localhost:3001');
}

export const viewport = {
  themeColor: '#0A2947',
};

export const metadata = {
  metadataBase,
  title: {
    default: `${SITE_NAME} — Furniture Store`,
    template: `%s | ${SITE_NAME}`,
  },
  description:
    'Solid wood sofas, dining tables, beds, and home furniture at Livora.',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    siteName: SITE_NAME,
    title: `${SITE_NAME} — Furniture Store`,
    description:
      'Solid wood sofas, dining tables, beds, and home furniture at Livora.',
    url: SITE_URL,
  },
  twitter: {
    card: 'summary_large_image',
    title: `${SITE_NAME} — Furniture Store`,
    description:
      'Solid wood sofas, dining tables, beds, and home furniture at Livora.',
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${playfair.variable} ${roboto.variable}`}
    >
      <body
        suppressHydrationWarning
        className="min-h-screen flex flex-col bg-white text-body font-sans text-[14px] font-normal leading-[1.5] antialiased overflow-x-clip"
      >
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{if(!sessionStorage.getItem('livora_intro_seen')){document.documentElement.dataset.livoraIntro='pending';}}catch(e){}})();`,
          }}
        />
        <Intro />
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-[2px] focus:bg-navy focus:px-4 focus:py-2.5 focus:text-[13px] focus:font-medium focus:text-white"
        >
          Skip to content
        </a>
        <Providers>
          <DockedCartShell>
            <Header />
            <main id="main-content" tabIndex={-1} className="w-full flex-1 focus:outline-none">
              {children}
            </main>
            <Footer />
          </DockedCartShell>
        </Providers>
      </body>
    </html>
  );
}
