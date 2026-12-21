import Link from 'next/link';

import { ApiImage } from '@/components/ui/api-image';
import type { PublicCategoryNode } from '@/lib/api/types';
import { plural } from '@/lib/format';

/** Two columns on phones (easy to tap), more as space allows. */
export function CategoryGrid({
  categories,
}: {
  categories: Omit<PublicCategoryNode, 'children'>[];
}) {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4 lg:grid-cols-4">
      {categories.map((c) => (
        <li key={c.id}>
          <Link
            href={`/c/${c.slug}`}
            className="group flex h-full flex-col overflow-hidden rounded-card border border-line bg-surface transition-colors hover:border-ink-3"
          >
            <div className="relative aspect-[4/3] bg-surface-2">
              <ApiImage
                image={c.image}
                alt=""
                sizes="(min-width: 1024px) 300px, (min-width: 640px) 33vw, 50vw"
                className="absolute inset-0 object-cover transition-transform duration-200 group-hover:scale-[1.03] motion-reduce:transition-none"
              />
            </div>
            <div className="p-3">
              <p className="leading-snug font-semibold">{c.name}</p>
              <p className="text-xs text-ink-3">{plural(c.productCount, 'product')}</p>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
