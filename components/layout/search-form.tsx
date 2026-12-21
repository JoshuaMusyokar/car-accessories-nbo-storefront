import { Search } from 'lucide-react';

import { cn } from '@/lib/cn';

/**
 * Plain GET form to /shop?q=, so search works before (or without) JavaScript.
 * Suggestions are layered on in Phase 3.
 */
export function SearchForm({
  id = 'site-search',
  className,
  defaultValue,
}: {
  /** Must be unique on the page; the header's phone field keeps the default (the bottom bar focuses it). */
  id?: string;
  className?: string;
  defaultValue?: string;
}) {
  return (
    <form action="/shop" method="get" role="search" className={cn('relative', className)}>
      <label htmlFor={id} className="sr-only">
        Search products
      </label>
      <input
        id={id}
        name="q"
        type="search"
        defaultValue={defaultValue}
        placeholder="Search accessories, brands or SKU"
        autoComplete="off"
        enterKeyHint="search"
        maxLength={100}
        className="h-11 w-full rounded-btn border border-frame-line bg-frame-2 pr-12 pl-4 text-[16px] text-on-frame placeholder:text-on-frame-2 focus:border-accent focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-accent"
      />
      <button
        type="submit"
        className="absolute top-0 right-0 inline-flex size-11 items-center justify-center rounded-r-btn bg-accent text-on-accent hover:bg-accent-hover"
      >
        <Search aria-hidden className="size-5" />
        <span className="sr-only">Search</span>
      </button>
    </form>
  );
}
