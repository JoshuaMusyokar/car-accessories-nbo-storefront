import type { Metadata } from 'next';

import { CatalogueView } from '@/components/catalogue/catalogue-view';
import { loadCatalogue } from '@/components/catalogue/load';
import { getSettings } from '@/lib/api/settings';
import { filterCount, heading, parseParams, type RawSearchParams } from '@/lib/catalogue';

interface Props {
  searchParams: Promise<RawSearchParams>;
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const params = parseParams(await searchParams);
  const { names } = await loadCatalogue(params);
  const filtered = Boolean(params.q) || filterCount(params) > 0 || params.page > 1;
  return {
    title: heading(params, names),
    // Every filter combination canonicalises to the plain catalogue; searches are not indexed.
    alternates: { canonical: '/shop' },
    robots: filtered ? { index: false, follow: true } : undefined,
  };
}

export default async function ShopPage({ searchParams }: Props) {
  const params = parseParams(await searchParams);
  const [data, settings] = await Promise.all([loadCatalogue(params), getSettings()]);
  return (
    <CatalogueView
      base="/shop"
      params={params}
      data={data}
      whatsappNumber={settings.whatsappNumber}
    />
  );
}
