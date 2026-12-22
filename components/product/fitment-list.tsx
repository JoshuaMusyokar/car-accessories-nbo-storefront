import { CarFront } from 'lucide-react';
import Link from 'next/link';

import type { FitmentDto } from '@/lib/api/types';
import { yearRange } from '@/lib/product';

/** Every car the product is listed for, grouped by make. Links go to that car's accessories. */
export function FitmentList({ fitments }: { fitments: FitmentDto[] }) {
  const byMake = new Map<string, { name: string; slug: string; rows: FitmentDto[] }>();
  for (const f of fitments) {
    const g = byMake.get(f.make.slug) ?? { ...f.make, rows: [] };
    g.rows.push(f);
    byMake.set(f.make.slug, g);
  }
  const groups = [...byMake.values()].sort((a, b) => a.name.localeCompare(b.name));

  return (
    <ul className="divide-y divide-line rounded-card border border-line bg-surface">
      {groups.map((g) => (
        <li key={g.slug} className="p-3">
          <p className="flex items-center gap-2 font-semibold text-ink">
            <CarFront aria-hidden className="size-4 text-ink-3" />
            {g.name}
          </p>
          <ul className="mt-1 space-y-1 pl-6 text-sm text-ink-2">
            {g.rows.map((f, i) => {
              const href = f.model ? `/cars/${g.slug}/${f.model.slug}` : `/cars/${g.slug}`;
              return (
                <li key={i} className="flex flex-wrap items-baseline gap-x-2">
                  <Link
                    href={href}
                    className="inline-flex min-h-11 items-center font-medium text-ink underline-offset-4 hover:underline"
                  >
                    {f.model ? f.model.name : `All ${g.name} models`}
                  </Link>
                  <span className="tabular">{yearRange(f.yearFrom, f.yearTo)}</span>
                  {f.notes && <span className="text-ink-3">· {f.notes}</span>}
                </li>
              );
            })}
          </ul>
        </li>
      ))}
    </ul>
  );
}
