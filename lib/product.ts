/**
 * Product page helpers: wording and the "does it fit my car" check. The check mirrors the
 * backend's fitment filter (products.query.ts) exactly, so the product page and the catalogue's
 * car filter never disagree.
 */
import type { FitmentDto, ProductDetailDto, ZoneDto } from './api/types';

export interface CarChoice {
  make: string;
  model?: string;
  year?: number;
}

export type FitResult =
  /** Fits every car. */
  | { kind: 'universal' }
  /** A fitment matches (as the catalogue filter would). */
  | { kind: 'fits' }
  /** Matches the make, but only for some models: the shopper has not said which. */
  | { kind: 'some-models'; models: string[] }
  | { kind: 'not-listed' };

const yearOk = (f: FitmentDto, year?: number) =>
  year === undefined ||
  ((f.yearFrom === null || f.yearFrom <= year) && (f.yearTo === null || f.yearTo >= year));

export function checkFit(
  product: Pick<ProductDetailDto, 'isUniversal' | 'fitments'>,
  car: CarChoice,
): FitResult {
  if (product.isUniversal) return { kind: 'universal' };
  const forMake = product.fitments.filter((f) => f.make.slug === car.make);
  const matches = forMake.filter(
    (f) =>
      (car.model === undefined || f.model === null || f.model.slug === car.model) &&
      yearOk(f, car.year),
  );
  if (matches.length === 0) return { kind: 'not-listed' };
  if (car.model === undefined && matches.every((f) => f.model !== null))
    return { kind: 'some-models', models: [...new Set(matches.map((f) => f.model!.name))] };
  return { kind: 'fits' };
}

/** "2012–2018", "2015 onwards", "Up to 2010", "All years". */
export function yearRange(from: number | null, to: number | null): string {
  if (from !== null && to !== null) return from === to ? String(from) : `${from}–${to}`;
  if (from !== null) return `${from} onwards`;
  if (to !== null) return `Up to ${to}`;
  return 'All years';
}

/** "Same day", "Same or next day", "1–2 days", "3 days". */
export function deliveryDays(min: number, max: number): string {
  if (max <= 0) return 'Same day';
  if (min <= 0 && max === 1) return 'Same or next day';
  if (min <= 0) return `Within ${max} days`;
  if (min === max) return `${min} ${min === 1 ? 'day' : 'days'}`;
  return `${min}–${max} days`;
}

/** The quickest zone, then the cheapest: the headline delivery line. */
export function headlineZone(zones: ZoneDto[]): ZoneDto | null {
  return (
    [...zones].sort((a, b) => a.estimatedDaysMax - b.estimatedDaysMax || a.fee - b.fee)[0] ?? null
  );
}

const AVAILABILITY = {
  IN_STOCK: 'https://schema.org/InStock',
  LOW_STOCK: 'https://schema.org/LimitedAvailability',
  OUT_OF_STOCK: 'https://schema.org/OutOfStock',
} as const;

/** schema.org Product, from the API's own values. */
export function productJsonLd(p: ProductDetailDto, url: string, currency: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: p.name,
    sku: p.sku,
    url,
    ...(p.images.length ? { image: p.images.map((i) => i.url) } : {}),
    ...(p.shortDescription || p.description
      ? { description: (p.shortDescription ?? p.description)!.slice(0, 500) }
      : {}),
    ...(p.brand ? { brand: { '@type': 'Brand', name: p.brand.name } } : {}),
    ...(p.ratingCount > 0
      ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: p.ratingAverage,
            reviewCount: p.ratingCount,
          },
        }
      : {}),
    offers: {
      '@type': 'Offer',
      url,
      price: p.price.toFixed(2),
      priceCurrency: currency,
      availability: AVAILABILITY[p.stockStatus],
      itemCondition: 'https://schema.org/NewCondition',
      ...(p.onSale && p.saleEndsAt ? { priceValidUntil: p.saleEndsAt.slice(0, 10) } : {}),
    },
  };
}

/** JSON for a <script> tag: "<" is escaped so content can never close the tag. */
export function jsonLdString(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
