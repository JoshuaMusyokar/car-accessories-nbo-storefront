import 'server-only';

import { cache } from 'react';

import { withQuery } from './errors';
import { serverGet, serverGetOrNull, serverGetPage } from './server';
import type {
  PageMeta,
  ProductCardDto,
  PublicBrandDto,
  PublicCategoryDetail,
  PublicMakeDto,
  PublicModelDto,
} from './types';
import { toApiQuery, type CatalogueParams } from '../catalogue';

/** One page of product cards. Throws ApiError; the page shows an error state with retry. */
export async function getProducts(
  params: CatalogueParams,
): Promise<{ data: ProductCardDto[]; meta: PageMeta }> {
  return serverGetPage<ProductCardDto>(withQuery('/products', toApiQuery(params)), {
    revalidate: 60,
    tags: ['products'],
  });
}

/** Brands with products, for the filter list and the brands page; empty when unreachable. */
export const getBrands = cache(async (): Promise<PublicBrandDto[]> => {
  try {
    const all = await serverGet<PublicBrandDto[]>('/brands', { revalidate: 300, tags: ['brands'] });
    return all.filter((b) => b.productCount > 0);
  } catch {
    return [];
  }
});

/** Null when the brand does not exist (the page 404s). */
export const getBrand = cache((slug: string) =>
  serverGetOrNull<PublicBrandDto>(`/brands/${encodeURIComponent(slug)}`, {
    revalidate: 300,
    tags: ['brands'],
  }),
);

/** Null when the category does not exist or is hidden (the page 404s). */
export const getCategory = cache((slug: string) =>
  serverGetOrNull<PublicCategoryDetail>(`/categories/${encodeURIComponent(slug)}`, {
    revalidate: 300,
    tags: ['categories'],
  }),
);

/** Makes for the car filters; they change rarely. Empty when unreachable. */
export const getMakes = cache(async (): Promise<PublicMakeDto[]> => {
  try {
    return await serverGet<PublicMakeDto[]>('/vehicles/makes', {
      revalidate: 3600,
      tags: ['vehicles'],
    });
  } catch {
    return [];
  }
});

/**
 * Models of a make. Null when the make does not exist; an empty list when the API is unreachable
 * (labels then fall back to the slug rather than failing the page).
 */
export const getModels = cache(async (make: string): Promise<PublicModelDto[] | null> => {
  try {
    return await serverGetOrNull<PublicModelDto[]>(
      `/vehicles/makes/${encodeURIComponent(make)}/models`,
      { revalidate: 3600, tags: ['vehicles'] },
    );
  } catch {
    return [];
  }
});
