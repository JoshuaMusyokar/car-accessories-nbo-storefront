import { X } from 'lucide-react';

import { carLabel, cleared, href, type CatalogueParams, type Names } from '@/lib/catalogue';
import { formatKsh } from '@/lib/format';

import { NavLink } from './catalogue-nav';

export interface Chip {
  label: string;
  href: string;
}

/** One removable chip per applied filter; locked params (fixed by the page) get none. */
export function buildChips(
  base: string,
  p: CatalogueParams,
  names: Names,
  locked: (keyof CatalogueParams)[],
): Chip[] {
  const chips: Chip[] = [];
  const add = (label: string, changes: Parameters<typeof href>[2]) =>
    chips.push({ label, href: href(base, p, changes, locked) });
  if (p.category && !locked.includes('category'))
    add(names.category ?? p.category, { category: undefined });
  if (!locked.includes('brand'))
    for (const b of p.brand) add(names.brands?.[b] ?? b, { brand: p.brand.filter((x) => x !== b) });
  if (p.make && !locked.includes('make')) {
    // One chip for the whole car: removing the make clears model and year too.
    add(carLabel(names.make ?? p.make, p.model && (names.model ?? p.model), p.year), {
      make: undefined,
    });
  } else {
    if (p.model && !locked.includes('model')) add(names.model ?? p.model, { model: undefined });
    if (p.year && !locked.includes('year')) add(String(p.year), { year: undefined });
  }
  if (p.minPrice !== undefined || p.maxPrice !== undefined) {
    const label =
      p.minPrice !== undefined && p.maxPrice !== undefined
        ? `${formatKsh(p.minPrice)} – ${formatKsh(p.maxPrice)}`
        : p.minPrice !== undefined
          ? `From ${formatKsh(p.minPrice)}`
          : `Up to ${formatKsh(p.maxPrice!)}`;
    add(label, { minPrice: undefined, maxPrice: undefined });
  }
  if (p.inStock) add('In stock', { inStock: false });
  if (p.onSale) add('On sale', { onSale: false });
  if (p.featured) add('Featured', { featured: false });
  if (p.bestSeller) add('Best sellers', { bestSeller: false });
  return chips;
}

export function ActiveChips({
  base,
  params,
  chips,
  locked,
}: {
  base: string;
  params: CatalogueParams;
  chips: Chip[];
  locked: (keyof CatalogueParams)[];
}) {
  if (chips.length === 0) return null;
  return (
    <ul aria-label="Applied filters" className="flex flex-wrap items-center gap-2">
      {chips.map((c) => (
        <li key={c.href}>
          <NavLink
            href={c.href}
            aria-label={`Remove filter: ${c.label}`}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-line bg-surface py-1 pr-3 pl-4 text-sm hover:border-ink-3 md:min-h-9"
          >
            {c.label}
            <X aria-hidden className="size-4 text-ink-3" />
          </NavLink>
        </li>
      ))}
      {chips.length > 1 && (
        <li>
          <NavLink
            href={`${base}${href('', cleared(params, locked), {}, locked)}`}
            className="inline-flex min-h-11 items-center px-2 text-sm font-semibold underline underline-offset-4 md:min-h-9"
          >
            Clear all
          </NavLink>
        </li>
      )}
    </ul>
  );
}
