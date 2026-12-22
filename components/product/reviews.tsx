'use client';
// Client component: sorting and "Show more" fetch further pages in the browser. The first page and
// the summary arrive with the server-rendered page, so reviews are visible without JavaScript.

import { Star } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';

import { NATIVE_SELECT } from '@/components/catalogue/sort-select';
import { Button } from '@/components/ui/button';
import { errorMessage } from '@/lib/api/errors';
import { fetchReviews } from '@/lib/api/reviews';
import type { PageMeta, ProductReviewsDto, PublicReviewDto, ReviewSort } from '@/lib/api/types';
import { formatDate, plural } from '@/lib/format';

const SORTS: { value: ReviewSort; label: string }[] = [
  { value: 'newest', label: 'Newest' },
  { value: 'highest', label: 'Highest rated' },
  { value: 'lowest', label: 'Lowest rated' },
];

export function Stars({ rating, className = 'size-4' }: { rating: number; className?: string }) {
  return (
    <span className="flex" aria-hidden>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={`${className} ${n <= Math.round(rating) ? 'fill-accent text-accent' : 'fill-line text-line'}`}
        />
      ))}
    </span>
  );
}

export function Reviews({
  slug,
  initial,
  pageSize,
}: {
  slug: string;
  initial: { data: ProductReviewsDto; meta: PageMeta };
  pageSize: number;
}) {
  const ids = useId();
  const { summary } = initial.data;
  const [sort, setSort] = useState<ReviewSort>('newest');
  const [items, setItems] = useState<PublicReviewDto[]>(initial.data.items);
  const [meta, setMeta] = useState(initial.meta);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const ctrl = useRef<AbortController | null>(null);
  useEffect(() => () => ctrl.current?.abort(), []);

  const load = async (page: number, nextSort: ReviewSort) => {
    ctrl.current?.abort();
    const c = (ctrl.current = new AbortController());
    setBusy(true);
    setError(null);
    try {
      const res = await fetchReviews(slug, page, nextSort, pageSize, c.signal);
      setItems((prev) => (page === 1 ? res.data.items : [...prev, ...res.data.items]));
      setMeta(res.meta);
    } catch (err) {
      if ((err as Error).name !== 'AbortError') setError(errorMessage(err));
    } finally {
      if (ctrl.current === c) setBusy(false);
    }
  };

  if (summary.count === 0) {
    return <p className="text-ink-2">No reviews yet.</p>;
  }

  const more = meta.page < meta.totalPages;

  return (
    <div className="grid gap-6 lg:grid-cols-[260px_1fr] lg:gap-10">
      <div>
        <p className="flex items-center gap-3">
          <span className="font-display text-4xl font-bold text-ink tabular">
            {summary.average.toFixed(1)}
          </span>
          <span>
            <Stars rating={summary.average} />
            <span className="mt-0.5 block text-sm text-ink-2">
              <span className="sr-only">Rated {summary.average.toFixed(1)} out of 5 from </span>
              {plural(summary.count, 'review')}
            </span>
          </span>
        </p>
        <dl className="mt-4 space-y-1.5">
          {(['5', '4', '3', '2', '1'] as const).map((star) => {
            const n = summary.distribution[star];
            const pct = summary.count ? Math.round((n / summary.count) * 100) : 0;
            return (
              <div key={star} className="flex items-center gap-2 text-sm">
                <dt className="w-14 text-ink-2">
                  {star} star<span className="sr-only">s</span>
                </dt>
                <dd className="flex flex-1 items-center gap-2">
                  <span
                    aria-hidden
                    className="h-2 flex-1 overflow-hidden rounded-full bg-surface-2"
                  >
                    <span
                      className="block h-full rounded-full bg-accent"
                      style={{ width: `${pct}%` }}
                    />
                  </span>
                  <span className="w-6 text-right text-ink-2 tabular">{n}</span>
                </dd>
              </div>
            );
          })}
        </dl>
      </div>

      <div>
        <div className="mb-3 flex items-center justify-end gap-2">
          <label htmlFor={`${ids}-sort`} className="text-sm text-ink-2">
            Sort
          </label>
          <div className="w-44">
            <select
              id={`${ids}-sort`}
              value={sort}
              onChange={(e) => {
                const s = e.target.value as ReviewSort;
                setSort(s);
                void load(1, s);
              }}
              className={NATIVE_SELECT}
            >
              {SORTS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
        </div>
        <ul
          aria-busy={busy}
          className={`divide-y divide-line ${busy && meta.page === 1 ? 'opacity-60' : ''}`}
        >
          {items.map((r) => (
            <li key={r.id} className="py-4 first:pt-0">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <Stars rating={r.rating} />
                <span className="sr-only">{r.rating} out of 5 stars</span>
                {r.title && <p className="font-semibold text-ink">{r.title}</p>}
              </div>
              <p className="mt-1 text-xs text-ink-2">
                {r.authorName} · {formatDate(r.createdAt)}
                {r.isVerifiedPurchase && (
                  <span className="ml-2 font-medium text-success">Verified purchase</span>
                )}
              </p>
              {r.comment && <p className="mt-2 whitespace-pre-line text-ink">{r.comment}</p>}
              {r.adminReply && (
                <div className="mt-3 rounded-card border-l-4 border-accent bg-surface-2 p-3 text-sm">
                  <p className="font-semibold text-ink">Reply from the shop</p>
                  <p className="mt-1 whitespace-pre-line text-ink-2">{r.adminReply}</p>
                </div>
              )}
            </li>
          ))}
        </ul>
        <div aria-live="polite">
          {error && (
            <p className="mt-3 text-sm text-sale">
              {error}{' '}
              <button
                type="button"
                onClick={() => void load(more ? meta.page + 1 : 1, sort)}
                className="min-h-11 font-semibold underline"
              >
                Try again
              </button>
            </p>
          )}
        </div>
        {more && (
          <Button
            variant="secondary"
            className="mt-3"
            loading={busy}
            onClick={() => void load(meta.page + 1, sort)}
          >
            Show more reviews
          </Button>
        )}
      </div>
    </div>
  );
}
