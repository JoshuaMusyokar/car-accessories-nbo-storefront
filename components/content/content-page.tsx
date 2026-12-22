import type { ReactNode } from 'react';

import { Breadcrumbs } from '@/components/ui/breadcrumbs';
import { Container } from '@/components/ui/container';
import { cn } from '@/lib/cn';

/** Frame for the help and policy pages: breadcrumb, one h1, an intro and readable line lengths. */
export function ContentPage({
  title,
  intro,
  updated,
  wide = false,
  children,
}: {
  title: string;
  intro?: ReactNode;
  /** "Last updated" line for policies. */
  updated?: string;
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <Container className="pt-2 pb-10 md:pt-4 md:pb-16">
      <Breadcrumbs items={[{ name: 'Home', href: '/' }, { name: title }]} />
      <div className={cn(wide ? 'max-w-5xl' : 'max-w-3xl')}>
        <h1 className="text-[clamp(1.75rem,1.4rem+1.6vw,2.5rem)] leading-tight">{title}</h1>
        {updated && <p className="mt-1 text-sm text-ink-3">Last updated {updated}</p>}
        {intro && <div className="mt-3 text-base text-ink-2 md:text-lg">{intro}</div>}
        <div className="mt-8 space-y-8">{children}</div>
      </div>
    </Container>
  );
}

/** A titled block of running text with list and link styles (there is no prose plugin). */
export function Section({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section
      aria-labelledby={id}
      className="space-y-3 leading-relaxed text-ink-2 [&_a]:font-semibold [&_a]:text-ink [&_a]:underline [&_a]:underline-offset-4 [&_li]:pl-1 [&_strong]:text-ink [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5"
    >
      <h2 id={id} className="text-xl text-ink md:text-2xl">
        {title}
      </h2>
      {children}
    </section>
  );
}
