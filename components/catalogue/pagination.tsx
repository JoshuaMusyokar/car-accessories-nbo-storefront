import { ChevronLeft, ChevronRight } from 'lucide-react';

import { href, pageItems, type CatalogueParams } from '@/lib/catalogue';
import { cn } from '@/lib/cn';

import { NavLink } from './catalogue-nav';

const ITEM =
  'inline-flex size-11 items-center justify-center rounded-btn text-sm font-semibold tabular';

/** Numbered pages (crawlable, easy to return to). Changing page scrolls back to the top. */
export function Pagination({
  base,
  params,
  totalPages,
  locked,
}: {
  base: string;
  params: CatalogueParams;
  totalPages: number;
  locked: (keyof CatalogueParams)[];
}) {
  if (totalPages <= 1) return null;
  const current = Math.min(params.page, totalPages);
  const to = (page: number) => href(base, params, { page }, locked);
  return (
    <nav aria-label="Pages" className="mt-8 flex items-center justify-center gap-1">
      {current > 1 ? (
        <NavLink
          href={to(current - 1)}
          scroll
          rel="prev"
          className={cn(ITEM, 'hover:bg-surface-2')}
        >
          <ChevronLeft aria-hidden className="size-5" />
          <span className="sr-only">Previous page</span>
        </NavLink>
      ) : (
        <span aria-hidden className={cn(ITEM, 'text-ink-3 opacity-40')}>
          <ChevronLeft className="size-5" />
        </span>
      )}
      <ol className="flex items-center gap-1">
        {pageItems(current, totalPages).map((n, i) =>
          n === '…' ? (
            <li key={`gap-${i}`} aria-hidden className="w-6 text-center text-ink-3">
              …
            </li>
          ) : (
            <li
              key={n}
              className={cn(
                n !== current &&
                  Math.abs(n - current) > 1 &&
                  n !== 1 &&
                  n !== totalPages &&
                  'hidden sm:block',
              )}
            >
              {n === current ? (
                <span aria-current="page" className={cn(ITEM, 'bg-ink text-surface')}>
                  <span className="sr-only">Page </span>
                  {n}
                </span>
              ) : (
                <NavLink href={to(n)} scroll className={cn(ITEM, 'hover:bg-surface-2')}>
                  <span className="sr-only">Page </span>
                  {n}
                </NavLink>
              )}
            </li>
          ),
        )}
      </ol>
      {current < totalPages ? (
        <NavLink
          href={to(current + 1)}
          scroll
          rel="next"
          className={cn(ITEM, 'hover:bg-surface-2')}
        >
          <ChevronRight aria-hidden className="size-5" />
          <span className="sr-only">Next page</span>
        </NavLink>
      ) : (
        <span aria-hidden className={cn(ITEM, 'text-ink-3 opacity-40')}>
          <ChevronRight className="size-5" />
        </span>
      )}
    </nav>
  );
}
