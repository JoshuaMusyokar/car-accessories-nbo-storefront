import { ChevronRight } from 'lucide-react';
import Link from 'next/link';

import { JsonLd } from '@/components/seo/json-ld';
import { breadcrumbJsonLd } from '@/lib/seo';
import { SITE_URL } from '@/lib/site';

/**
 * Trail of links; the last item is the current page. Scrolls sideways on narrow screens.
 * Also emits the same trail as schema.org BreadcrumbList for search results.
 */
export function Breadcrumbs({ items }: { items: { name: string; href?: string }[] }) {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd(items, SITE_URL)} />
      <nav
        aria-label="Breadcrumb"
        className="mb-2 [scrollbar-width:none] overflow-x-auto text-sm text-ink-2"
      >
        <ol className="flex items-center whitespace-nowrap">
          {items.map((item, i) => (
            <li key={`${item.name}-${i}`} className="flex items-center">
              {i > 0 && <ChevronRight aria-hidden className="mx-1 size-4 shrink-0 text-ink-3" />}
              {item.href && i < items.length - 1 ? (
                <Link
                  href={item.href}
                  className="inline-flex min-h-11 items-center hover:text-ink hover:underline"
                >
                  {item.name}
                </Link>
              ) : (
                <span
                  aria-current="page"
                  className="inline-flex min-h-11 items-center font-medium text-ink"
                >
                  {item.name}
                </span>
              )}
            </li>
          ))}
        </ol>
      </nav>
    </>
  );
}
