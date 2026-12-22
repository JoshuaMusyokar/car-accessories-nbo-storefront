import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { CatalogueView } from '@/components/catalogue/catalogue-view';
import { LinkChips } from '@/components/catalogue/link-chips';
import { loadCatalogue } from '@/components/catalogue/load';
import { Breadcrumbs } from '@/components/ui/breadcrumbs';
import { getCategory } from '@/lib/api/catalogue';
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

const LOCKED: (keyof CatalogueParams)[] = ['category'];

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategory(slug);
  if (!category) return {};
  const p = parseParams(await searchParams);
  return {
    title: category.metaTitle ?? category.name,
    description:
      category.metaDescription ??
      category.description ??
      `${category.name} for your car: prices in Kenya, fitment and delivery across Nairobi.`,
    alternates: { canonical: `/c/${category.slug}` },
    robots:
      filterCount(p, LOCKED) > 0 || p.q || p.page > 1 ? { index: false, follow: true } : undefined,
  };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const category = await getCategory(slug);
  if (!category) notFound();

  const p = { ...parseParams(await searchParams), category: category.slug };
  const [data, settings] = await Promise.all([loadCatalogue(p), getSettings()]);
  data.names.category = category.name;
  const base = `/c/${category.slug}`;

  return (
    <CatalogueView
      base={base}
      params={p}
      locked={LOCKED}
      data={data}
      title={category.name}
      whatsappNumber={settings.whatsappNumber}
      above={
        <Breadcrumbs
          items={[
            { name: 'Home', href: '/' },
            { name: 'Categories', href: '/categories' },
            ...category.breadcrumb.map((c) => ({ name: c.name, href: `/c/${c.slug}` })),
          ]}
        />
      }
      intro={
        <>
          {category.description && (
            <p className="mb-4 max-w-prose text-ink-2">{category.description}</p>
          )}
          <LinkChips
            label="Subcategories"
            items={category.children
              .filter((c) => c.productCount > 0)
              .map((c) => ({ name: c.name, href: `/c/${c.slug}`, count: c.productCount }))}
          />
        </>
      }
    />
  );
}
