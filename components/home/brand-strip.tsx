import Link from 'next/link';

import { ApiImage } from '@/components/ui/api-image';
import { Container } from '@/components/ui/container';
import { SectionHeading } from '@/components/ui/section-heading';
import type { PublicBrandDto } from '@/lib/api/types';

/** Featured brands: logos where uploaded, otherwise the name. */
export function BrandStrip({ brands }: { brands: PublicBrandDto[] }) {
  if (brands.length === 0) return null;
  return (
    <Container as="section" aria-labelledby="home-brands" className="py-8 md:py-12">
      <SectionHeading id="home-brands" title="Top brands" href="/brands" linkLabel="All brands" />
      <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
        {brands.slice(0, 12).map((b) => (
          <li key={b.id}>
            <Link
              href={`/brands/${b.slug}`}
              className="flex h-20 items-center justify-center rounded-card border border-line bg-surface p-3 text-center text-sm font-semibold hover:border-ink-3"
            >
              {b.logo ? (
                <>
                  <ApiImage image={b.logo} alt="" sizes="160px" className="object-contain" />
                  <span className="sr-only">{b.name}</span>
                </>
              ) : (
                b.name
              )}
            </Link>
          </li>
        ))}
      </ul>
    </Container>
  );
}
