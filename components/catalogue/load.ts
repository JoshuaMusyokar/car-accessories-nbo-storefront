import 'server-only';

import { getBrands, getMakes, getModels, getProducts } from '@/lib/api/catalogue';
import { ApiError } from '@/lib/api/errors';
import { getCategoryTree } from '@/lib/api/settings';
import type { PageMeta, ProductCardDto, PublicCategoryNode } from '@/lib/api/types';
import type { CatalogueParams, Names } from '@/lib/catalogue';

import type { FilterOptions } from './filter-panel';

export type Results =
  { ok: true; products: ProductCardDto[]; meta: PageMeta } | { ok: false; message: string };

export interface CatalogueData {
  results: Results;
  options: FilterOptions;
  names: Names;
}

function flatten(nodes: PublicCategoryNode[], depth = 0): FilterOptions['categories'] {
  return nodes.flatMap((n) => [
    { slug: n.slug, name: n.name, depth },
    ...flatten(n.children, depth + 1),
  ]);
}

/** Products plus everything the filters and chips need, fetched in parallel (all cached). */
export async function loadCatalogue(params: CatalogueParams): Promise<CatalogueData> {
  const [results, tree, brands, makes, models] = await Promise.all([
    getProducts(params).then(
      ({ data, meta }): Results => ({ ok: true, products: data, meta }),
      (err: unknown): Results => ({
        ok: false,
        message:
          err instanceof ApiError && err.code === 'RATE_LIMITED'
            ? 'Too many requests just now. Please wait a moment and try again.'
            : 'We couldn’t load products. Check your connection and try again.',
      }),
    ),
    getCategoryTree(),
    getBrands(),
    getMakes(),
    params.make ? getModels(params.make) : Promise.resolve(null),
  ]);

  const categories = flatten(tree ?? []);
  return {
    results,
    options: {
      categories,
      brands: brands.map((b) => ({ slug: b.slug, name: b.name, count: b.productCount })),
      makes: makes.map((m) => ({ slug: m.slug, name: m.name })),
    },
    names: {
      category: categories.find((c) => c.slug === params.category)?.name,
      brands: Object.fromEntries(brands.map((b) => [b.slug, b.name])),
      make: makes.find((m) => m.slug === params.make)?.name,
      model: models?.find((m) => m.slug === params.model)?.name,
    },
  };
}
