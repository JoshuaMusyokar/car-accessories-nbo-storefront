import { ArrowRight } from 'lucide-react';
import Link from 'next/link';

import { cn } from '@/lib/cn';

/** Section title with an optional kicker and "View all" link. Renders an h2 unless told otherwise. */
export function SectionHeading({
  title,
  kicker,
  href,
  linkLabel = 'View all',
  as: Tag = 'h2',
  id,
  className,
}: {
  title: string;
  kicker?: string;
  href?: string;
  linkLabel?: string;
  as?: 'h1' | 'h2' | 'h3';
  id?: string;
  className?: string;
}) {
  return (
    <div className={cn('mb-5 flex items-end justify-between gap-4 md:mb-6', className)}>
      <div>
        {kicker && (
          <p className="mb-1 font-display text-xs font-semibold tracking-wider text-ink-3 uppercase">
            {kicker}
          </p>
        )}
        <Tag id={id} className="text-[clamp(1.375rem,1.1rem+1.2vw,1.875rem)]">
          {title}
        </Tag>
      </div>
      {href && (
        <Link
          href={href}
          className="inline-flex min-h-11 shrink-0 items-center gap-1 text-sm font-semibold text-ink underline-offset-4 hover:underline"
        >
          {linkLabel}
          <span className="sr-only"> {title}</span>
          <ArrowRight aria-hidden className="size-4" />
        </Link>
      )}
    </div>
  );
}
