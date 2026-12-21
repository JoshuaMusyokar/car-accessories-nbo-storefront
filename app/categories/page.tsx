import type { Metadata } from 'next';
import Link from 'next/link';

import { Container } from '@/components/ui/container';
import { getCategoryTree } from '@/lib/api/settings';

import { CategoryGrid } from './category-grid';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'All categories',
  alternates: { canonical: '/categories' },
};

export default async function CategoriesPage() {
  const categories = await getCategoryTree();
  return (
    <Container className="py-8 md:py-12">
      <h1 className="mb-6 text-[clamp(1.75rem,1.4rem+1.6vw,2.5rem)]">All categories</h1>
      {categories === null ? (
        <p role="alert" className="text-ink-2">
          Categories could not be loaded right now.{' '}
          <Link href="/categories" className="font-semibold underline underline-offset-4">
            Try again
          </Link>
        </p>
      ) : categories.length === 0 ? (
        <p className="text-ink-2">
          No categories yet.{' '}
          <Link href="/shop" className="font-semibold underline underline-offset-4">
            Browse all products
          </Link>
        </p>
      ) : (
        <>
          <CategoryGrid categories={categories} />
          {categories.some((c) => c.children.length > 0) && (
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {categories
                .filter((c) => c.children.length > 0)
                .map((c) => (
                  <section key={c.id} aria-labelledby={`cat-${c.id}`}>
                    <h2 id={`cat-${c.id}`} className="text-lg">
                      <Link href={`/c/${c.slug}`} className="hover:underline">
                        {c.name}
                      </Link>
                    </h2>
                    <ul className="mt-1">
                      {c.children.map((child) => (
                        <li key={child.id}>
                          <Link
                            href={`/c/${child.slug}`}
                            className="inline-flex min-h-11 items-center text-ink-2 hover:text-ink"
                          >
                            {child.name}
                            <span className="ml-1 text-ink-3 tabular">({child.productCount})</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </section>
                ))}
            </div>
          )}
        </>
      )}
    </Container>
  );
}
