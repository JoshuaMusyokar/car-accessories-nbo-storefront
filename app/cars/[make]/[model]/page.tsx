import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { CatalogueView } from '@/components/catalogue/catalogue-view';
import { loadCatalogue } from '@/components/catalogue/load';
import { Breadcrumbs } from '@/components/ui/breadcrumbs';
import { getMakes, getModels } from '@/lib/api/catalogue';
import { getSettings } from '@/lib/api/settings';
import {
  carLabel,
  filterCount,
  parseParams,
  type CatalogueParams,
  type RawSearchParams,
} from '@/lib/catalogue';

interface Props {
  params: Promise<{ make: string; model: string }>;
  searchParams: Promise<RawSearchParams>;
}

const LOCKED: (keyof CatalogueParams)[] = ['make', 'model'];

async function find(makeSlug: string, modelSlug: string) {
  const make = (await getMakes()).find((m) => m.slug === makeSlug);
  if (!make) return null;
  const model = (await getModels(make.slug))?.find((m) => m.slug === modelSlug);
  return model ? { make, model } : null;
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { make: makeSlug, model: modelSlug } = await params;
  const found = await find(makeSlug, modelSlug);
  if (!found) return {};
  const name = `${found.make.name} ${found.model.name}`;
  const p = parseParams(await searchParams);
  return {
    title: `${name} accessories`,
    description: `Accessories that fit the ${name}: seat covers, floor mats, electronics and more.`,
    alternates: { canonical: `/cars/${found.make.slug}/${found.model.slug}` },
    // A year is a useful landing page too; other filters are not.
    robots:
      filterCount(p, LOCKED) > 0 || p.q || p.page > 1 ? { index: false, follow: true } : undefined,
  };
}

export default async function ModelPage({ params, searchParams }: Props) {
  const { make: makeSlug, model: modelSlug } = await params;
  const found = await find(makeSlug, modelSlug);
  if (!found) notFound();
  const { make, model } = found;

  const p = { ...parseParams({ ...(await searchParams), make: make.slug }), model: model.slug };
  const [data, settings] = await Promise.all([loadCatalogue(p), getSettings()]);
  data.names.make = make.name;
  data.names.model = model.name;

  return (
    <CatalogueView
      base={`/cars/${make.slug}/${model.slug}`}
      params={p}
      locked={LOCKED}
      data={data}
      title={`${carLabel(make.name, model.name, p.year)} accessories`}
      whatsappNumber={settings.whatsappNumber}
      above={
        <Breadcrumbs
          items={[
            { name: 'Home', href: '/' },
            { name: 'Shop by car', href: '/cars' },
            { name: make.name, href: `/cars/${make.slug}` },
            { name: model.name },
          ]}
        />
      }
    />
  );
}
