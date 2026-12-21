import Link from 'next/link';

import { SearchForm } from '@/components/layout/search-form';
import { buttonClasses } from '@/components/ui/button';
import { Container } from '@/components/ui/container';

export default function NotFound() {
  return (
    <Container className="py-12 md:py-20">
      <p className="font-display text-sm font-semibold tracking-wider text-ink-3 uppercase">404</p>
      <h1 className="mt-1 text-[clamp(1.75rem,1.4rem+1.6vw,2.5rem)]">We couldn’t find that page</h1>
      <p className="mt-3 max-w-prose text-ink-2">
        The link may be old, or the product may no longer be available. Try a search, or start from
        our categories.
      </p>
      <div className="mt-6 max-w-xl rounded-card bg-frame p-3">
        <SearchForm id="not-found-search" />
      </div>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <Link href="/categories" className={buttonClasses({ size: 'lg' })}>
          Browse categories
        </Link>
        <Link href="/" className={buttonClasses({ variant: 'secondary', size: 'lg' })}>
          Go to the home page
        </Link>
      </div>
    </Container>
  );
}
