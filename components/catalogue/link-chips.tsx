import Link from 'next/link';

import { cn } from '@/lib/cn';

/** Plain navigation chips (subcategories, models, years) under a landing page heading. */
export function LinkChips({
  label,
  items,
}: {
  label: string;
  items: { name: string; href: string; current?: boolean; count?: number }[];
}) {
  if (items.length === 0) return null;
  return (
    <ul
      aria-label={label}
      className="mb-5 flex [scrollbar-width:none] gap-2 overflow-x-auto pb-1 md:flex-wrap"
    >
      {items.map((it) => (
        <li key={it.href} className="shrink-0">
          <Link
            href={it.href}
            aria-current={it.current ? 'page' : undefined}
            className={cn(
              'inline-flex min-h-11 items-center gap-1 rounded-full border px-4 text-sm whitespace-nowrap',
              it.current
                ? 'border-ink bg-ink text-surface'
                : 'border-line bg-surface hover:border-ink-3',
            )}
          >
            {it.name}
            {it.count !== undefined && (
              <span className="text-xs tabular opacity-70">{it.count}</span>
            )}
          </Link>
        </li>
      ))}
    </ul>
  );
}
