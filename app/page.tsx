import type { Metadata } from 'next';
import Link from 'next/link';

import { BrandStrip } from '@/components/home/brand-strip';
import { CarFinder } from '@/components/home/car-finder';
import { Hero } from '@/components/home/hero';
import { Highlights } from '@/components/home/highlights';
import { ProductRail } from '@/components/home/product-rail';
import { PromoTiles } from '@/components/home/promo-tiles';
import { Container } from '@/components/ui/container';
import { SectionHeading } from '@/components/ui/section-heading';
import { getMakes } from '@/lib/api/catalogue';
import { getHome } from '@/lib/api/home';
import { getSettings } from '@/lib/api/settings';

import { CategoryGrid } from './categories/category-grid';

export const revalidate = 300;

export const metadata: Metadata = { alternates: { canonical: '/' } };

/** One API call for the page content (GET /home), plus cached settings and makes. */
export default async function HomePage() {
  const [home, settings, makes] = await Promise.all([getHome(), getSettings(), getMakes()]);

  return (
    <>
      <Hero banners={home?.hero ?? []} storeName={settings.storeName} tagline={settings.tagline} />

      {makes.length > 0 && (
        <Container className="relative z-10 -mt-6 md:-mt-12">
          <CarFinder makes={makes} />
        </Container>
      )}

      {home === null ? (
        <Container className="py-12">
          <div role="alert" className="rounded-card border border-line bg-surface p-6">
            <h2 className="text-xl">Products didn’t load</h2>
            <p className="mt-1 text-ink-2">
              We couldn’t reach the shop just now. Check your connection, then{' '}
              <Link href="/" className="font-semibold text-ink underline underline-offset-4">
                try again
              </Link>{' '}
              or{' '}
              <Link
                href="/categories"
                className="font-semibold text-ink underline underline-offset-4"
              >
                browse categories
              </Link>
              .
            </p>
          </div>
        </Container>
      ) : (
        <>
          <div className="mt-6 md:mt-8">
            <Highlights items={home.highlights} />
          </div>

          {home.featuredCategories.length > 0 && (
            <Container as="section" aria-labelledby="home-categories" className="py-8 md:py-12">
              <SectionHeading
                id="home-categories"
                title="Shop by category"
                href="/categories"
                linkLabel="All categories"
              />
              <CategoryGrid categories={home.featuredCategories.slice(0, 8)} />
            </Container>
          )}

          <ProductRail
            id="home-featured"
            title="Featured"
            kicker="Hand-picked"
            href="/shop?featured=true"
            products={home.featuredProducts}
          />
          <PromoTiles promos={home.promos} />
          <ProductRail
            id="home-deals"
            title="Deals"
            kicker="On sale now"
            href="/shop?onSale=true"
            products={home.onSale}
          />
          <ProductRail
            id="home-best"
            title="Best sellers"
            href="/shop?bestSeller=true&sort=popular"
            products={home.bestSellers}
          />
          <BrandStrip brands={home.featuredBrands} />
          <ProductRail
            id="home-new"
            title="New arrivals"
            href="/shop?sort=newest"
            products={home.newArrivals}
          />
          <div className="h-4 md:h-8" />
        </>
      )}
    </>
  );
}
