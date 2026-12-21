import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { CatalogueView } from '@/components/catalogue/catalogue-view';
import { LinkChips } from '@/components/catalogue/link-chips';
import { loadCatalogue } from '@/components/catalogue/load';
import { Breadcrumbs } from '@/components/ui/breadcrumbs';
import { getMakes, getModels } from '@/lib/api/catalogue';
import { getSettings } from '@/lib/api/settings';
import {
  filterCount,
  parseParams,
  type CatalogueParams,
  type RawSearchParams,
} from '@/lib/catalogue';

interface Props {
  params: Promise<{ make: string }>;
  searchParams: Promise<RawSearchParams>;
}

const LOCKED: (keyof CatalogueParams)[] = ['make'];

async function findMake(slug: string) {
  return (await getMakes()).find((m) => m.slug === slug) ?? null;
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const make = await findMake((await params).make);
  if (!make) return {};
  const p = parseParams(await searchParams);
  return {
    title: `${make.name} accessories`,
    description: `Car accessories that fit your ${make.name}, from seat covers to electronics.`,
    alternates: { canonical: `/cars/${make.slug}` },
    robots:
      filterCount(p, LOCKED) > 0 || p.q || p.page > 1 ? { index: false, follow: true } : undefined,
  };
}

export default async function MakePage({ params, searchParams }: Props) {
  const make = await findMake((await params).make);
  if (!make) notFound();

  // A model picked in the filters stays a query param here; its own page is /cars/make/model.
  const p = parseParams({ ...(await searchParams), make: make.slug });
  const [data, models, settings] = await Promise.all([
    loadCatalogue(p),
    getModels(make.slug),
    getSettings(),
  ]);

  return (
    <CatalogueView
      base={`/cars/${make.slug}`}
      params={p}
      locked={LOCKED}
      data={data}
      title={`${make.name} accessories`}
      whatsappNumber={settings.whatsappNumber}
      above={
        <Breadcrumbs
          items={[
            { name: 'Home', href: '/' },
            { name: 'Shop by car', href: '/cars' },
            { name: make.name },
          ]}
        />
      }
      intro={
        <LinkChips
          label={`${make.name} models`}
          items={(models ?? []).map((m) => ({
            name: m.name,
            href: `/cars/${make.slug}/${m.slug}`,
          }))}
        />
      }
    />
  );
}
