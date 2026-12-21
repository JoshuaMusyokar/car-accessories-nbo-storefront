import Link from 'next/link';

import { buttonClasses } from '@/components/ui/button';
import { Container } from '@/components/ui/container';
import { SectionHeading } from '@/components/ui/section-heading';
import { getCategoryTree, getSettings } from '@/lib/api/settings';

import { CategoryGrid } from './categories/category-grid';

export const revalidate = 300;

/** Phase 1 home: hero and categories. Phase 2 replaces it with the full GET /home page. */
export default async function HomePage() {
  const [settings, tree] = await Promise.all([getSettings(), getCategoryTree()]);
  const categories = tree ?? [];
  const featured = categories.filter((c) => c.isFeatured);
  return (
    <>
      <section className="bg-frame text-on-frame">
        <Container className="py-10 md:py-16">
          <h1 className="max-w-2xl text-[clamp(1.75rem,1.2rem+2.4vw,2.5rem)]">
            {settings.storeName}
          </h1>
          {settings.tagline && (
            <p className="mt-3 max-w-xl text-on-frame-2 md:text-lg">{settings.tagline}</p>
          )}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link href="/shop" className={buttonClasses({ size: 'lg' })}>
              Shop all products
            </Link>
            <Link href="/categories" className={buttonClasses({ variant: 'on-frame', size: 'lg' })}>
              Browse categories
            </Link>
          </div>
        </Container>
      </section>
      {categories.length > 0 && (
        <Container as="section" className="py-10 md:py-[72px]">
          <SectionHeading title="Shop by category" href="/categories" linkLabel="All categories" />
          <CategoryGrid categories={featured.length >= 4 ? featured : categories} />
        </Container>
      )}
    </>
  );
}
