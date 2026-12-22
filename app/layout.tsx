import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import type { ReactNode } from 'react';

import { SessionRestorer } from '@/components/auth/use-session';
import { WishlistProvider } from '@/components/wishlist/wishlist-provider';
import { AddedNotice } from '@/components/cart/added-notice';
import { CartDrawer } from '@/components/cart/cart-drawer';
import { CartProvider } from '@/components/cart/cart-provider';
import { BottomNav } from '@/components/layout/bottom-nav';
import { Footer } from '@/components/layout/footer';
import { Header } from '@/components/layout/header';
import { JsonLd } from '@/components/seo/json-ld';
import { getCategoryTree, getSettings } from '@/lib/api/settings';
import { storeJsonLd } from '@/lib/seo';
import { SITE_URL } from '@/lib/site';

import '@/styles/globals.css';

// Self-hosted (no request to Google at runtime), latin subset only.
const inter = localFont({
  src: './fonts/inter-latin-var.woff2',
  weight: '100 900',
  display: 'swap',
  variable: '--font-inter',
});

const barlow = localFont({
  src: [
    { path: './fonts/barlow-semi-condensed-latin-600-normal.woff2', weight: '600' },
    { path: './fonts/barlow-semi-condensed-latin-700-normal.woff2', weight: '700' },
  ],
  display: 'swap',
  variable: '--font-barlow',
  // Headings only: not preloaded, so on slow data the body font and the first images load first.
  // The size-matched fallback keeps the swap from shifting the layout.
  preload: false,
});

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  const description =
    s.metaDescription ?? s.tagline ?? `${s.storeName}: car accessories in Nairobi.`;
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: s.metaTitle ?? s.storeName, template: `%s | ${s.storeName}` },
    description,
    applicationName: s.storeName,
    openGraph: { type: 'website', siteName: s.storeName, locale: 'en_KE', description },
    formatDetection: { telephone: false },
    // Staging: keep every page out of search (robots.txt says the same).
    ...(process.env.NEXT_PUBLIC_NOINDEX === '1' ? { robots: { index: false, follow: false } } : {}),
  };
}

export const viewport: Viewport = {
  themeColor: '#0e0f11',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const [settings, tree] = await Promise.all([getSettings(), getCategoryTree()]);
  const categories = tree ?? [];
  return (
    <html lang="en-KE" className={`${inter.variable} ${barlow.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <JsonLd data={storeJsonLd(settings, SITE_URL)} />
        <SessionRestorer />
        <CartProvider>
          <WishlistProvider>
            <a
              href="#main"
              className="sr-only z-50 rounded-btn bg-accent px-4 py-3 font-semibold text-on-accent focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
            >
              Skip to content
            </a>
            <Header settings={settings} categories={categories} />
            <main id="main" tabIndex={-1} className="flex-1 outline-none">
              {children}
            </main>
            {/* Room under the footer for the fixed bottom bar on phones. */}
            <div className="bg-frame pb-bottom-bar md:pb-0">
              <Footer settings={settings} categories={categories} />
            </div>
            <BottomNav />
            <CartDrawer />
            <AddedNotice />
          </WishlistProvider>
        </CartProvider>
      </body>
    </html>
  );
}
