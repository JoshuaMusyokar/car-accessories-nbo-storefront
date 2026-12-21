import type { Metadata } from 'next';
import Link from 'next/link';

import { ApiImage } from '@/components/ui/api-image';
import { Container } from '@/components/ui/container';
import { getBrands } from '@/lib/api/catalogue';
import { plural } from '@/lib/format';

export const revalidate = 300;

export const metadata: Metadata = { title: 'Brands', alternates: { canonical: '/brands' } };

export default async function BrandsPage() {
  const brands = await getBrands();
  return (
    <Container className="py-8 md:py-12">
      <h1 className="mb-6 text-[clamp(1.75rem,1.4rem+1.6vw,2.5rem)]">Brands</h1>
      {brands.length === 0 ? (
        <p className="text-ink-2">
          No brands to show right now.{' '}
          <Link href="/shop" className="font-semibold underline underline-offset-4">
            Browse all products
          </Link>
        </p>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4 lg:grid-cols-5">
          {brands.map((b) => (
            <li key={b.id}>
              <Link
                href={`/brands/${b.slug}`}
                className="flex h-full flex-col items-center justify-center gap-2 rounded-card border border-line bg-surface p-4 text-center hover:border-ink-3"
              >
                {b.logo && (
                  <span className="block h-12 w-28">
                    <ApiImage image={b.logo} alt="" sizes="112px" className="object-contain" />
                  </span>
                )}
                <span className="font-semibold">{b.name}</span>
                <span className="text-xs text-ink-3">{plural(b.productCount, 'product')}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Container>
  );
}
