'use client';
// Client component: plus/minus buttons around a number.

import { Minus, Plus } from 'lucide-react';

import { cn } from '@/lib/cn';

/** Quantity control with 44 px buttons; the value is announced when it changes. */
export function Stepper({
  value,
  min = 1,
  max,
  onChange,
  disabled = false,
  label,
  size = 'md',
}: {
  value: number;
  min?: number;
  max: number;
  onChange: (next: number) => void;
  disabled?: boolean;
  /** e.g. "Quantity of Portable Tyre Inflator" */
  label: string;
  size?: 'sm' | 'md';
}) {
  const btn = cn(
    'inline-flex size-11 items-center justify-center hover:bg-surface-2 disabled:opacity-40',
  );
  return (
    <div
      role="group"
      aria-label={label}
      className={cn(
        'inline-flex items-center rounded-btn border border-line bg-surface',
        disabled && 'opacity-60',
      )}
    >
      <button
        type="button"
        onClick={() => onChange(value - 1)}
        disabled={disabled || value <= min}
        className={cn(btn, 'rounded-l-btn')}
      >
        <Minus aria-hidden className="size-4" />
        <span className="sr-only">One fewer</span>
      </button>
      <output
        aria-live="polite"
        className={cn('text-center font-semibold tabular', size === 'sm' ? 'w-8' : 'w-10')}
      >
        {value}
      </output>
      <button
        type="button"
        onClick={() => onChange(value + 1)}
        disabled={disabled || value >= max}
        className={cn(btn, 'rounded-r-btn')}
      >
        <Plus aria-hidden className="size-4" />
        <span className="sr-only">One more</span>
      </button>
    </div>
  );
}
