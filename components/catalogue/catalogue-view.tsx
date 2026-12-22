import type { ReactNode } from 'react';

import { ProductCard } from '@/components/product/product-card';
import { Container } from '@/components/ui/container';
import { heading, href, type CatalogueParams, type Names } from '@/lib/catalogue';
import { plural } from '@/lib/format';

import { ActiveChips, buildChips } from './active-chips';
import { CatalogueNav, NavLink, ResultsRegion } from './catalogue-nav';
import { EmptyState } from './empty-state';
import { DesktopFilters, MobileFilters } from './filter-controls';
import type { CatalogueData } from './load';
import { MyCarToggle } from './my-car-toggle';
import { Pagination } from './pagination';
import { SortSelect } from './sort-select';

/**
 * The shared catalogue layout for /shop and the category, brand and car pages.
 * `locked` params are fixed by the page's path: no chip, no filter control, not in the query.
 */
export function CatalogueView({
  base,
  params,
  locked = [],
  data,
  title,
  above,
  intro,
  whatsappNumber,
}: {
  base: string;
  params: CatalogueParams;
  locked?: (keyof CatalogueParams)[];
  data: CatalogueData;
  /** Overrides the generated heading (landing pages use their own name). */
  title?: string;
  /** Breadcrumbs and the like, above the heading. */
  above?: ReactNode;
  /** Short text and subcategory links under the heading. */
  intro?: ReactNode;
  whatsappNumber: string | null;
}) {
  const { results, options, names } = data;
  const h1 = title ?? heading(params, names);
  const chips = buildChips(base, params, names as Names, locked);
  const total = results.ok ? results.meta.total : 0;

  const countText = (() => {
    if (!results.ok) return '';
    const { page, limit, total: t } = results.meta;
    if (t === 0) return 'No products';
    if (t <= limit) return plural(t, 'product');
    const from = (page - 1) * limit + 1;
    const to = Math.min(page * limit, t);
    return `${from}–${to} of ${t} products`;
  })();

  return (
    <CatalogueNav>
      <Container className="py-5 md:py-8">
        {above}
        <div className="mb-4 flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
          <h1 className="text-[clamp(1.625rem,1.3rem+1.4vw,2.25rem)]">{h1}</h1>
          <p aria-live="polite" className="text-sm text-ink-2 tabular">
            {countText}
          </p>
        </div>
        {intro}

        <div className="lg:grid lg:grid-cols-[260px_1fr] lg:gap-8">
          <aside aria-label="Filters" className="hidden lg:block">
            <div className="sticky top-[calc(var(--header-h,114px)+1rem)] max-h-[calc(100dvh-var(--header-h,114px)-2rem)] overflow-y-auto pr-2 pb-6">
              <DesktopFilters base={base} params={params} locked={locked} options={options} />
            </div>
          </aside>

          <div className="min-w-0">
            {/* Phones: Filters + Sort stay reachable under the sticky header. */}
            <div className="sticky top-[var(--header-h,116px)] z-20 -mx-4 mb-3 flex gap-2 border-b border-line bg-bg/95 px-4 py-2 backdrop-blur lg:static lg:mx-0 lg:mb-4 lg:justify-end lg:border-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
              <MobileFilters
                base={base}
                params={params}
                locked={locked}
                options={options}
                total={total}
              />
              <SortSelect
                base={base}
                params={params}
                locked={locked}
                className="flex-1 lg:flex-none"
              />
            </div>

            <div className="mb-4 flex flex-col gap-3 empty:hidden">
              <MyCarToggle base={base} params={params} locked={locked} />
              <ActiveChips base={base} params={params} chips={chips} locked={locked} />
            </div>

            <ResultsRegion>
              {!results.ok ? (
                <div role="alert" className="rounded-card border border-line bg-surface p-6">
                  <h2 className="text-xl">Products didn’t load</h2>
                  <p className="mt-1 text-ink-2">{results.message}</p>
                  <NavLink
                    href={href(base, params, { page: params.page }, locked)}
                    className="mt-4 inline-flex min-h-11 items-center font-semibold underline underline-offset-4"
                  >
                    Try again
                  </NavLink>
                </div>
              ) : results.products.length === 0 ? (
                <EmptyState
                  chips={chips}
                  allHref={params.q || chips.length ? base : '/shop'}
                  whatsappNumber={whatsappNumber}
                  lookingFor={h1
                    .replace(/^Results for /, '')
                    .replace(/^All products/, 'an accessory')}
                />
              ) : (
                <>
                  {/* Keeps the outline h1 → h2 → card h3 for screen readers. */}
                  <h2 className="sr-only">Products</h2>
                  <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4 xl:grid-cols-4">
                    {results.products.map((p, i) => (
                      <li key={p.id}>
                        <ProductCard product={p} priority={i < 2} />
                      </li>
                    ))}
                  </ul>
                  <Pagination
                    base={base}
                    params={params}
                    totalPages={results.meta.totalPages}
                    locked={locked}
                  />
                </>
              )}
            </ResultsRegion>
          </div>
        </div>
      </Container>
    </CatalogueNav>
  );
}
