'use client';
// Error boundaries must be client components (Next.js requirement).

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { startTransition, useEffect } from 'react';

import { Button, buttonClasses } from '@/components/ui/button';
import { Container } from '@/components/ui/container';

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const router = useRouter();

  useEffect(() => {
    // The digest links this to the server log without showing internals to the shopper.
    console.error(error.digest ?? error.message);
  }, [error]);

  const retry = () =>
    startTransition(() => {
      router.refresh();
      reset();
    });

  return (
    <Container className="py-12 md:py-20">
      <h1 className="text-[clamp(1.75rem,1.4rem+1.6vw,2.5rem)]">Something went wrong</h1>
      <p role="alert" className="mt-3 max-w-prose text-ink-2">
        This page didn’t load properly. It’s usually a weak connection; please try again.
      </p>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <Button size="lg" onClick={retry}>
          Try again
        </Button>
        <Link href="/" className={buttonClasses({ variant: 'secondary', size: 'lg' })}>
          Go to the home page
        </Link>
      </div>
    </Container>
  );
}
