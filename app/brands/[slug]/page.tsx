import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { CatalogueView } from '@/components/catalogue/catalogue-view';
import { loadCatalogue } from '@/components/catalogue/load';
import { Breadcrumbs } from '@/components/ui/breadcrumbs';
import { getBrand } from '@/lib/api/catalogue';
import { getSettings } from '@/lib/api/settings';
import {
  filterCount,
  parseParams,
  type CatalogueParams,
  type RawSearchParams,
} from '@/lib/catalogue';

interface Props {
  params: Promise<{ slug: string }>;
  searchParams: Promise<RawSearchParams>;
}

const LOCKED: (keyof CatalogueParams)[] = ['brand'];

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const brand = await getBrand((await params).slug);
  if (!brand) return {};
  const p = parseParams(await searchParams);
  return {
    title: `${brand.name} car accessories`,
    description:
      brand.description ??
      `${brand.name} car accessories in Kenya: prices, fitment for your car and delivery across Nairobi.`,
    alternates: { canonical: `/brands/${brand.slug}` },
    robots:
      filterCount(p, LOCKED) > 0 || p.q || p.page > 1 ? { index: false, follow: true } : undefined,
  };
}

export default async function BrandPage({ params, searchParams }: Props) {
  const brand = await getBrand((await params).slug);
  if (!brand) notFound();

  const p = { ...parseParams(await searchParams), brand: [brand.slug] };
  const [data, settings] = await Promise.all([loadCatalogue(p), getSettings()]);

  return (
    <CatalogueView
      base={`/brands/${brand.slug}`}
      params={p}
      locked={LOCKED}
      data={data}
      title={brand.name}
      whatsappNumber={settings.whatsappNumber}
      above={
        <Breadcrumbs
          items={[
            { name: 'Home', href: '/' },
            { name: 'Brands', href: '/brands' },
            { name: brand.name },
          ]}
        />
      }
      intro={
        brand.description ? (
          <p className="mb-4 max-w-prose text-ink-2">{brand.description}</p>
        ) : null
      }
    />
  );
}
