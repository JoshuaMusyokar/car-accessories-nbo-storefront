import { Star } from 'lucide-react';

/** "★ 4.5 (12)". Nothing when there are no reviews yet. */
export function Rating({ average, count }: { average: number; count: number }) {
  if (count === 0) return null;
  return (
    <p className="flex items-center gap-1 text-xs text-ink-2">
      <Star aria-hidden className="size-3.5 fill-accent text-accent" />
      <span className="tabular">
        <span className="sr-only">Rated </span>
        {average.toFixed(1)}
        <span className="sr-only"> out of 5 from</span> ({count}
        <span className="sr-only"> {count === 1 ? 'review' : 'reviews'}</span>)
      </span>
    </p>
  );
}
