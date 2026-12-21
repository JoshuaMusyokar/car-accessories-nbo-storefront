import type { Metadata } from 'next';
import Link from 'next/link';

import { ApiImage } from '@/components/ui/api-image';
import { Container } from '@/components/ui/container';
import { getMakes } from '@/lib/api/catalogue';

export const revalidate = 3600;

export const metadata: Metadata = {
  title: 'Shop by car',
  description: 'Find accessories that fit your car: choose the make, then the model.',
  alternates: { canonical: '/cars' },
};

export default async function CarsPage() {
  const makes = await getMakes();
  const sorted = [...makes].sort((a, b) => a.name.localeCompare(b.name));
  return (
    <Container className="py-8 md:py-12">
      <h1 className="text-[clamp(1.75rem,1.4rem+1.6vw,2.5rem)]">Shop by car</h1>
      <p className="mt-2 mb-6 max-w-prose text-ink-2">
        Choose your car’s make to see accessories that fit it. Universal accessories fit every car.
      </p>
      {sorted.length === 0 ? (
        <p className="text-ink-2">
          Car makes couldn’t be loaded right now.{' '}
          <Link href="/cars" className="font-semibold underline underline-offset-4">
            Try again
          </Link>
        </p>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4 lg:grid-cols-5">
          {sorted.map((m) => (
            <li key={m.id}>
              <Link
                href={`/cars/${m.slug}`}
                className="flex h-full min-h-20 flex-col items-center justify-center gap-2 rounded-card border border-line bg-surface p-4 text-center font-semibold hover:border-ink-3"
              >
                {m.logo && (
                  <span className="block h-10 w-20">
                    <ApiImage image={m.logo} alt="" sizes="80px" className="object-contain" />
                  </span>
                )}
                {m.name}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Container>
  );
}
