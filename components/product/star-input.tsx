'use client';
// Client component: a 1–5 star picker built from native radios (arrow keys work, one tab stop).

import { Star } from 'lucide-react';
import { useId } from 'react';

import { cn } from '@/lib/cn';

export const RATING_LABELS = ['Poor', 'Fair', 'Good', 'Very good', 'Excellent'];

export function StarInput({
  value,
  onChange,
  error,
  legend = 'Your rating',
}: {
  value: number;
  onChange: (rating: number) => void;
  error?: string;
  legend?: string;
}) {
  const ids = useId();
  return (
    <fieldset aria-describedby={error ? `${ids}-error` : undefined}>
      <legend className="mb-1 text-sm font-medium text-ink">{legend}</legend>
      <div className="flex items-center gap-1">
        {RATING_LABELS.map((label, i) => {
          const n = i + 1;
          return (
            <label key={n} className="relative cursor-pointer">
              <input
                type="radio"
                name="rating"
                value={n}
                checked={value === n}
                onChange={() => onChange(n)}
                className="peer sr-only"
              />
              <span className="flex size-11 items-center justify-center rounded-btn peer-focus-visible:outline-2 peer-focus-visible:outline-accent">
                <Star
                  aria-hidden
                  className={cn('size-7', n <= value ? 'fill-accent text-accent' : 'text-ink-3')}
                />
              </span>
              <span className="sr-only">
                {n} {n === 1 ? 'star' : 'stars'}, {label}
              </span>
            </label>
          );
        })}
        <span aria-hidden className="ml-2 text-sm text-ink-2">
          {value ? RATING_LABELS[value - 1] : ''}
        </span>
      </div>
      {error && (
        <p id={`${ids}-error`} className="mt-1 text-sm font-medium text-sale">
          {error}
        </p>
      )}
    </fieldset>
  );
}
