import 'server-only';

import { cache } from 'react';

import { withQuery } from './errors';
import { serverGet, serverGetOrNull, serverGetPage, serverGetWithMeta } from './server';
import type {
  PageMeta,
  ProductCardDto,
  ProductDetailDto,
  ProductReviewsDto,
  ZoneDto,
} from './types';

const tags = (slug: string) => ['products', `product:${slug}`];

/** Null when the product does not exist or is hidden (the page 404s). */
export const getProduct = cache((slug: string) =>
  serverGetOrNull<ProductDetailDto>(`/products/${encodeURIComponent(slug)}`, {
    revalidate: 300,
    tags: tags(slug),
  }),
);

/** Up to 8 related products; empty on any failure (the rail is optional). */
export async function getRelated(slug: string): Promise<ProductCardDto[]> {
  try {
    return await serverGet<ProductCardDto[]>(`/products/${encodeURIComponent(slug)}/related`, {
      revalidate: 300,
      tags: tags(slug),
    });
  } catch {
    return [];
  }
}

export const REVIEWS_PAGE_SIZE = 6;

/** The first page of reviews with the summary; null when they could not be loaded. */
export async function getReviews(
  slug: string,
): Promise<{ data: ProductReviewsDto; meta: PageMeta } | null> {
  try {
    const { data, meta } = await serverGetWithMeta<ProductReviewsDto>(
      withQuery(`/products/${encodeURIComponent(slug)}/reviews`, { limit: REVIEWS_PAGE_SIZE }),
      { revalidate: 300, tags: [...tags(slug), 'reviews'] },
    );
    return {
      data,
      meta: meta ?? { page: 1, limit: REVIEWS_PAGE_SIZE, total: data.items.length, totalPages: 1 },
    };
  } catch {
    return null;
  }
}

/** Active delivery zones (fees and days); empty when unreachable. */
export const getZones = cache(async (): Promise<ZoneDto[]> => {
  try {
    return await serverGet<ZoneDto[]>('/delivery/zones', { revalidate: 600, tags: ['delivery'] });
  } catch {
    return [];
  }
});

/** Featured products to pre-render at build time; none when the API is not reachable. */
export async function getFeaturedSlugs(): Promise<string[]> {
  try {
    const { data } = await serverGetPage<ProductCardDto>(
      withQuery('/products', { featured: true, limit: 24 }),
      { revalidate: 300 },
    );
    return data.map((p) => p.slug);
  } catch {
    return [];
  }
}
