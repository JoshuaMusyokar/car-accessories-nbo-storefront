import { clientRequest } from './client';
import { withQuery } from './errors';
import type { PageMeta, ProductReviewsDto, ReviewSort } from './types';

/** A page of a product's approved reviews, from the browser ("Show more", sorting). */
export async function fetchReviews(
  slug: string,
  page: number,
  sort: ReviewSort,
  limit: number,
  signal?: AbortSignal,
): Promise<{ data: ProductReviewsDto; meta: PageMeta }> {
  const { data, meta } = await clientRequest<ProductReviewsDto>(
    withQuery(`/products/${encodeURIComponent(slug)}/reviews`, { page, sort, limit }),
    { signal },
  );
  return { data, meta: meta ?? { page, limit, total: data.items.length, totalPages: page } };
}
