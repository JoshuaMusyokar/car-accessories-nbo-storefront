import { Check } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { ProductRail } from '@/components/home/product-rail';
import { BuyBox } from '@/components/product/buy-box';
import { DeliveryInfo } from '@/components/product/delivery-info';
import { FitCheck } from '@/components/product/fit-check';
import { FitmentList } from '@/components/product/fitment-list';
import { Gallery } from '@/components/product/gallery';
import { Reviews, Stars } from '@/components/product/reviews';
import { StockHint } from '@/components/product/stock-hint';
import { WriteReview } from '@/components/product/write-review';
import { ViewTracker } from '@/components/product/view-tracker';
import { JsonLd } from '@/components/seo/json-ld';
import { WishlistButton } from '@/components/wishlist/wishlist-button';
import { Badge } from '@/components/ui/badge';
import { Breadcrumbs } from '@/components/ui/breadcrumbs';
import { Container } from '@/components/ui/container';
import { Price } from '@/components/ui/price';
import {
  getFeaturedSlugs,
  getProduct,
  getRelated,
  getReviews,
  getZones,
  REVIEWS_PAGE_SIZE,
} from '@/lib/api/product';
import { getSettings } from '@/lib/api/settings';
import { formatDate, plural } from '@/lib/format';
import { productJsonLd } from '@/lib/product';
import { SITE_URL } from '@/lib/site';

interface Props {
  params: Promise<{ slug: string }>;
}

export const revalidate = 300;

/** Featured products are built ahead; the rest render on first visit and are then cached. */
export async function generateStaticParams() {
  return (await getFeaturedSlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await getProduct((await params).slug);
  if (!product) return {};
  const description =
    product.metaDescription ??
    product.shortDescription ??
    product.description?.slice(0, 160) ??
    `${product.name}: price in Kenya, fitment and delivery across Nairobi.`;
  const image = product.images[0];
  return {
    title: product.metaTitle ?? product.name,
    description,
    alternates: { canonical: `/p/${product.slug}` },
    openGraph: {
      type: 'website',
      title: product.name,
      description,
      url: `/p/${product.slug}`,
      // Without a photo, the shop's default share image (a page-level openGraph replaces it).
      images: image
        ? [{ url: image.url, alt: image.alt ?? product.name }]
        : [{ url: '/opengraph-image.png', width: 1200, height: 630, alt: product.name }],
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();

  const [settings, zones, reviews, related] = await Promise.all([
    getSettings(),
    getZones(),
    getReviews(product.slug),
    getRelated(product.slug),
  ]);
  const url = `${SITE_URL}/p/${product.slug}`;
  const leaf = product.category.at(-1);

  return (
    <>
      <JsonLd data={productJsonLd(product, url, settings.currency)} />
      <ViewTracker slug={product.slug} />

      <Container className="pt-2 pb-8 md:pt-4 md:pb-12">
        <Breadcrumbs
          items={[
            { name: 'Home', href: '/' },
            ...product.category.map((c) => ({ name: c.name, href: `/c/${c.slug}` })),
            { name: product.name },
          ]}
        />

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-10">
          <div className="lg:sticky lg:top-[calc(var(--header-h,116px)+1rem)] lg:self-start">
            <Gallery images={product.images} name={product.name} />
          </div>

          <div className="space-y-4">
            <div>
              {product.brand && (
                <Link
                  href={`/brands/${product.brand.slug}`}
                  className="inline-flex min-h-11 items-center text-sm font-semibold tracking-wide text-ink-2 uppercase hover:text-ink hover:underline"
                >
                  {product.brand.name}
                </Link>
              )}
              <h1 className="text-[clamp(1.5rem,1.2rem+1.2vw,2.25rem)] leading-tight">
                {product.name}
              </h1>
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-2">
                {product.ratingCount > 0 && (
                  <a
                    href="#reviews"
                    className="inline-flex min-h-11 items-center gap-1.5 hover:underline"
                  >
                    <Stars rating={product.ratingAverage} />
                    <span className="tabular">
                      {product.ratingAverage.toFixed(1)} ({plural(product.ratingCount, 'review')})
                    </span>
                  </a>
                )}
                <span>
                  SKU <span className="tabular">{product.sku}</span>
                </span>
              </div>
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Price pricing={product} size="lg" />
                {product.badge && <Badge tone="accent">{product.badge}</Badge>}
              </div>
              {product.onSale && product.saleEndsAt && (
                <p className="mt-1 text-sm font-medium text-sale">
                  Offer ends {formatDate(product.saleEndsAt)}
                </p>
              )}
              <StockHint
                status={product.stockStatus}
                lowStockQuantity={product.lowStockQuantity}
                showInStock
                className="mt-2 text-sm"
              />
            </div>

            {product.shortDescription && <p className="text-ink-2">{product.shortDescription}</p>}

            {product.isUniversal ? (
              <p className="flex items-center gap-2 rounded-card border border-line bg-surface p-3 text-sm font-medium text-ink">
                <Check aria-hidden className="size-4 text-success" />
                Universal fit: works with any car
              </p>
            ) : product.fitments.length > 0 ? (
              <FitCheck
                fitments={product.fitments}
                whatsappNumber={settings.whatsappNumber}
                product={{ name: product.name, sku: product.sku, url }}
              />
            ) : null}

            <BuyBox product={product} productUrl={url} whatsappNumber={settings.whatsappNumber} />
            <WishlistButton productId={product.id} productName={product.name} />

            <DeliveryInfo zones={zones} settings={settings} />
          </div>
        </div>

        <div className="mt-10 grid gap-10 lg:mt-14 lg:max-w-4xl">
          {product.specs.length > 0 && (
            <section aria-labelledby="specs">
              <h2 id="specs" className="mb-3 text-2xl">
                Specifications
              </h2>
              <dl className="divide-y divide-line rounded-card border border-line bg-surface text-sm">
                {product.specs.map((s, i) => (
                  <div key={i} className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-3 p-3">
                    <dt className="text-ink-2">{s.label}</dt>
                    <dd className="font-medium text-ink">{s.value}</dd>
                  </div>
                ))}
                {product.weightGrams != null && (
                  <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-3 p-3">
                    <dt className="text-ink-2">Weight</dt>
                    <dd className="font-medium text-ink tabular">
                      {product.weightGrams >= 1000
                        ? `${(product.weightGrams / 1000).toLocaleString('en-KE')} kg`
                        : `${product.weightGrams} g`}
                    </dd>
                  </div>
                )}
              </dl>
            </section>
          )}

          {product.description && product.description !== product.shortDescription && (
            <section aria-labelledby="description">
              <h2 id="description" className="mb-3 text-2xl">
                Description
              </h2>
              <p className="max-w-prose whitespace-pre-line text-ink">{product.description}</p>
            </section>
          )}

          {!product.isUniversal && product.fitments.length > 0 && (
            <section aria-labelledby="fits">
              <h2 id="fits" className="mb-3 text-2xl">
                Fits these cars
              </h2>
              <FitmentList fitments={product.fitments} />
            </section>
          )}

          <section
            aria-labelledby="reviews"
            className="scroll-mt-[calc(var(--header-h,116px)+1rem)]"
          >
            <h2 id="reviews" className="mb-3 text-2xl">
              Reviews
            </h2>
            {reviews ? (
              <Reviews slug={product.slug} initial={reviews} pageSize={REVIEWS_PAGE_SIZE} />
            ) : (
              <p className="text-ink-2">Reviews could not be loaded right now.</p>
            )}
            <div className="mt-6">
              <WriteReview productId={product.id} productName={product.name} />
            </div>
          </section>
        </div>
      </Container>

      {related.length > 0 && (
        <ProductRail
          id="related"
          title="You may also like"
          href={leaf ? `/c/${leaf.slug}` : '/shop'}
          products={related}
        />
      )}
    </>
  );
}
