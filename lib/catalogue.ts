/**
 * Catalogue URL state. The URL is the single source of truth for filters, sort and page, so links
 * are shareable and the back button works. Parsing is lenient: anything the API would reject is
 * dropped here, so a hand-edited or stale URL still shows products instead of an error.
 */
import type { Query } from './api/errors';

export const PAGE_SIZE = 24;

export const SORTS = [
  { value: 'relevance', label: 'Best match' },
  { value: 'newest', label: 'Newest' },
  { value: 'popular', label: 'Most popular' },
  { value: 'price_asc', label: 'Price: low to high' },
  { value: 'price_desc', label: 'Price: high to low' },
  { value: 'rating', label: 'Top rated' },
  { value: 'name_asc', label: 'Name: A to Z' },
] as const;
export type Sort = (typeof SORTS)[number]['value'];

export interface CatalogueParams {
  q?: string;
  category?: string;
  brand: string[];
  make?: string;
  model?: string;
  year?: number;
  minPrice?: number;
  maxPrice?: number;
  onSale: boolean;
  inStock: boolean;
  featured: boolean;
  bestSeller: boolean;
  sort?: Sort;
  page: number;
}

export type RawSearchParams = Record<string, string | string[] | undefined>;

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const MAX_BRANDS = 20;

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)?.trim();
const slug = (v: string | undefined) => (v && v.length <= 120 && SLUG.test(v) ? v : undefined);
const flag = (v: string | undefined) => v === 'true' || v === '1';

function int(v: string | undefined, min: number, max: number): number | undefined {
  if (!v || !/^\d+$/.test(v)) return undefined;
  const n = Number(v);
  return n >= min && n <= max ? n : undefined;
}

export function parseParams(raw: RawSearchParams): CatalogueParams {
  const q = first(raw.q)?.replace(/\s+/g, ' ').slice(0, 100) || undefined;
  const brand = [
    ...new Set(
      (first(raw.brand) ?? '')
        .split(',')
        .map((b) => slug(b.trim()))
        .filter((b): b is string => Boolean(b)),
    ),
  ].slice(0, MAX_BRANDS);
  const make = slug(first(raw.make));
  let minPrice = int(first(raw.minPrice), 0, 99_999_999);
  let maxPrice = int(first(raw.maxPrice), 0, 99_999_999);
  if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice)
    [minPrice, maxPrice] = [maxPrice, minPrice];
  const sortRaw = first(raw.sort);
  const sort = SORTS.find((s) => s.value === sortRaw)?.value;
  return {
    q,
    category: slug(first(raw.category)),
    brand,
    // The API needs a make before a model or year.
    make,
    model: make ? slug(first(raw.model)) : undefined,
    year: make ? int(first(raw.year), 1950, 2100) : undefined,
    minPrice,
    maxPrice,
    onSale: flag(first(raw.onSale)),
    inStock: flag(first(raw.inStock)),
    featured: flag(first(raw.featured)),
    bestSeller: flag(first(raw.bestSeller)),
    // "Best match" only means something with a search term.
    sort: sort === 'relevance' && !q ? undefined : sort,
    page: int(first(raw.page), 1, 10_000) ?? 1,
  };
}

/** Query for GET /products. */
export function toApiQuery(p: CatalogueParams): Query {
  return {
    q: p.q,
    category: p.category,
    brand: p.brand.join(','),
    make: p.make,
    model: p.model,
    year: p.year,
    minPrice: p.minPrice,
    maxPrice: p.maxPrice,
    onSale: p.onSale,
    inStock: p.inStock,
    featured: p.featured,
    bestSeller: p.bestSeller,
    sort: p.sort,
    page: p.page > 1 ? p.page : undefined,
    limit: PAGE_SIZE,
  };
}

/** Canonical URL query for these params; keys in a fixed order so equal states give equal URLs. */
export function toSearch(p: CatalogueParams, omit: (keyof CatalogueParams)[] = []): string {
  const q = toApiQuery(p);
  delete q.limit;
  for (const k of omit) delete q[k];
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(q)) {
    if (v !== undefined && v !== null && v !== '' && v !== false) params.set(k, String(v));
  }
  const s = params.toString().replace(/%2C/g, ',');
  return s ? `?${s}` : '';
}

export type ParamChanges = Partial<Omit<CatalogueParams, 'page'>> & { page?: number };

/** A new state; any filter change goes back to page 1 unless a page is given. */
export function withChanges(p: CatalogueParams, changes: ParamChanges): CatalogueParams {
  const next: CatalogueParams = { ...p, page: 1, ...changes };
  if (!next.make) {
    next.model = undefined;
    next.year = undefined;
  }
  if (next.sort === 'relevance' && !next.q) next.sort = undefined;
  return next;
}

export function href(
  base: string,
  p: CatalogueParams,
  changes: ParamChanges = {},
  omit: (keyof CatalogueParams)[] = [],
): string {
  return `${base}${toSearch(withChanges(p, changes), omit)}`;
}

/** Filters cleared, keeping the search, sort and whatever the page itself fixes. */
export function cleared(
  params: CatalogueParams,
  locked: (keyof CatalogueParams)[],
): CatalogueParams {
  const keep = (k: keyof CatalogueParams) => locked.includes(k);
  return withChanges(params, {
    category: keep('category') ? params.category : undefined,
    brand: keep('brand') ? params.brand : [],
    make: keep('make') ? params.make : undefined,
    model: keep('model') ? params.model : undefined,
    year: undefined,
    minPrice: undefined,
    maxPrice: undefined,
    onSale: false,
    inStock: false,
    featured: false,
    bestSeller: false,
  });
}

/** How many filters are applied (the "Filters (3)" badge). Sort, page and search do not count. */
export function filterCount(p: CatalogueParams, locked: (keyof CatalogueParams)[] = []): number {
  const on = (k: keyof CatalogueParams, v: boolean) => (v && !locked.includes(k) ? 1 : 0);
  return (
    on('category', Boolean(p.category)) +
    (locked.includes('brand') ? 0 : p.brand.length) +
    on('make', Boolean(p.make)) +
    on('minPrice', p.minPrice !== undefined || p.maxPrice !== undefined) +
    on('onSale', p.onSale) +
    on('inStock', p.inStock) +
    on('featured', p.featured) +
    on('bestSeller', p.bestSeller)
  );
}

/** Pagination with ellipses: [1, '…', 4, 5, 6, '…', 12]. */
export function pageItems(current: number, total: number): (number | '…')[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages = new Set([1, total, current - 1, current, current + 1]);
  if (current <= 3) [2, 3, 4].forEach((n) => pages.add(n));
  if (current >= total - 2) [total - 3, total - 2, total - 1].forEach((n) => pages.add(n));
  const sorted = [...pages].filter((n) => n >= 1 && n <= total).sort((a, b) => a - b);
  const out: (number | '…')[] = [];
  sorted.forEach((n, i) => {
    const prev = sorted[i - 1];
    if (prev !== undefined && n - prev > 1) out.push('…');
    out.push(n);
  });
  return out;
}

export interface Names {
  category?: string;
  brands?: Record<string, string>;
  make?: string;
  model?: string;
}

/** "Toyota Axio 2016" from whatever parts are known. */
export function carLabel(make?: string, model?: string, year?: number): string {
  return [make, model, year].filter(Boolean).join(' ');
}

/** The page heading for a catalogue state. */
export function heading(p: CatalogueParams, names: Names = {}): string {
  const brandNames = p.brand.map((b) => names.brands?.[b] ?? b);
  let base: string;
  if (p.q) base = `Results for “${p.q}”`;
  else if (p.category && names.category) base = names.category;
  else if (brandNames.length === 1) base = brandNames[0]!;
  else if (p.onSale) base = 'Deals';
  else if (p.bestSeller) base = 'Best sellers';
  else if (p.featured) base = 'Featured';
  else base = p.make ? 'Accessories' : 'All products';
  const car = p.make
    ? carLabel(names.make ?? p.make, p.model && (names.model ?? p.model), p.year)
    : '';
  return car ? `${base} for ${car}` : base;
}
