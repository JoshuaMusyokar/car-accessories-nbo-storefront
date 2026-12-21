'use client';
// Client component: changing the sort navigates at once (inside the catalogue transition).

import { useId } from 'react';

import { href, SORTS, type CatalogueParams, type Sort } from '@/lib/catalogue';
import { cn } from '@/lib/cn';

import { useCatalogueNav } from './catalogue-nav';

export const NATIVE_SELECT =
  'h-11 w-full appearance-none rounded-btn border border-line bg-surface bg-[url("data:image/svg+xml,%3Csvg%20xmlns=%27http://www.w3.org/2000/svg%27%20viewBox=%270%200%2024%2024%27%20fill=%27none%27%20stroke=%27%2364686f%27%20stroke-width=%272%27%3E%3Cpath%20d=%27m6%209%206%206%206-6%27/%3E%3C/svg%3E")] bg-[length:18px] bg-[right_10px_center] bg-no-repeat pr-9 pl-3 text-[16px] text-ink md:text-sm disabled:opacity-50';

export function SortSelect({
  base,
  params,
  locked,
  className,
}: {
  base: string;
  params: CatalogueParams;
  locked: (keyof CatalogueParams)[];
  className?: string;
}) {
  const { navigate } = useCatalogueNav();
  const id = useId();
  const options = SORTS.filter((s) => s.value !== 'relevance' || params.q);
  const current: Sort = params.sort ?? (params.q ? 'relevance' : 'newest');
  return (
    <div className={cn('flex items-center gap-2', className)}>
      <label htmlFor={id} className="sr-only shrink-0 text-sm text-ink-2 lg:not-sr-only">
        Sort
      </label>
      <select
        id={id}
        value={current}
        onChange={(e) => navigate(href(base, params, { sort: e.target.value as Sort }, locked))}
        className={NATIVE_SELECT}
      >
        {options.map((s) => (
          <option key={s.value} value={s.value}>
            {s.label}
          </option>
        ))}
      </select>
    </div>
  );
}
