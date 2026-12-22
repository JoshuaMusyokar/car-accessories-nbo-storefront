import type { MetadataRoute } from 'next';

import { getBrands, getMakes, getModels } from '@/lib/api/catalogue';
import { withQuery } from '@/lib/api/errors';
import { serverGetPage } from '@/lib/api/server';
import { getCategoryTree } from '@/lib/api/settings';
import type { ProductCardDto, PublicCategoryNode } from '@/lib/api/types';
import { SITE_URL } from '@/lib/site';

// Rebuilt at most hourly; product edits show up within the hour.
export const revalidate = 3600;

const PAGE = 100; // the API's maximum page size
const MAX_PAGES = 100; // 10,000 products: well past this shop's size, and under the 50,000-URL limit

/** Every active product slug, page by page. A failure part-way keeps what was read. */
async function productSlugs(): Promise<string[]> {
  const slugs: string[] = [];
  for (let page = 1; page <= MAX_PAGES; page++) {
    try {
      const { data, meta } = await serverGetPage<ProductCardDto>(
        withQuery('/products', { page, limit: PAGE, sort: 'newest' }),
        { revalidate: 3600 },
      );
      slugs.push(...data.map((p) => p.slug));
      if (page >= meta.totalPages) break;
    } catch {
      break;
    }
  }
  return slugs;
}

const flatten = (nodes: PublicCategoryNode[]): PublicCategoryNode[] =>
  nodes.flatMap((n) => [n, ...flatten(n.children)]);

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, tree, brands, makes] = await Promise.all([
    productSlugs(),
    getCategoryTree(),
    getBrands(),
    getMakes(),
  ]);
  const models = await Promise.all(
    makes.map(async (m) => ({ make: m.slug, models: (await getModels(m.slug)) ?? [] })),
  );

  const url = (
    path: string,
    priority: number,
    changeFrequency: 'daily' | 'weekly' | 'monthly',
  ) => ({
    url: `${SITE_URL}${path}`,
    changeFrequency,
    priority,
  });

  return [
    url('/', 1, 'daily'),
    url('/shop', 0.9, 'daily'),
    url('/categories', 0.7, 'weekly'),
    url('/brands', 0.6, 'weekly'),
    url('/cars', 0.7, 'weekly'),
    url('/delivery', 0.4, 'monthly'),
    url('/contact', 0.4, 'monthly'),
    url('/returns', 0.3, 'monthly'),
    url('/privacy', 0.2, 'monthly'),
    url('/terms', 0.2, 'monthly'),
    ...flatten(tree ?? [])
      .filter((c) => c.productCount > 0)
      .map((c) => url(`/c/${c.slug}`, 0.8, 'daily')),
    ...brands.map((b) => url(`/brands/${b.slug}`, 0.6, 'weekly')),
    ...makes.filter((m) => m.modelCount > 0).map((m) => url(`/cars/${m.slug}`, 0.6, 'weekly')),
    ...models.flatMap(({ make, models: list }) =>
      list.map((m) => url(`/cars/${make}/${m.slug}`, 0.6, 'weekly')),
    ),
    ...products.map((slug) => url(`/p/${slug}`, 0.8, 'weekly')),
  ];
}
