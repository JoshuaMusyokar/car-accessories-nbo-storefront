import type { ReactNode } from 'react';

import { Container } from '@/components/ui/container';

/** Narrow centred card for the sign-in pages; one h1 per page. */
export function AuthCard({
  title,
  intro,
  children,
  footer,
}: {
  title: string;
  intro?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <Container className="py-6 md:py-12">
      <div className="mx-auto max-w-md">
        <div className="rounded-card border border-line bg-surface p-5 md:p-8">
          <h1 className="text-3xl">{title}</h1>
          {intro && <div className="mt-2 text-ink-2">{intro}</div>}
          <div className="mt-6">{children}</div>
        </div>
        {footer && <div className="mt-4 text-center text-sm text-ink-2">{footer}</div>}
      </div>
    </Container>
  );
}
