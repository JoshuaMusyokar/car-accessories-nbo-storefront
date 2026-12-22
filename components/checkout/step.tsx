import { Check } from 'lucide-react';
import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

export type StepState = 'current' | 'done' | 'upcoming';

/**
 * One checkout step. The current one is open; finished ones collapse to a summary with "Change";
 * later ones show only their title. The heading takes focus when the step opens (see CheckoutView).
 */
export function Step({
  id,
  number,
  title,
  state,
  summary,
  onChange,
  children,
}: {
  id: string;
  number: number;
  title: string;
  state: StepState;
  summary?: ReactNode;
  onChange?: () => void;
  children?: ReactNode;
}) {
  return (
    <section
      aria-labelledby={`${id}-title`}
      className={cn(
        'rounded-card border bg-surface p-4 md:p-5',
        state === 'current' ? 'border-ink' : 'border-line',
      )}
    >
      <div className="flex items-center gap-3">
        <span
          aria-hidden
          className={cn(
            'inline-flex size-7 shrink-0 items-center justify-center rounded-full text-sm font-bold',
            state === 'done' && 'bg-success text-white',
            state === 'current' && 'bg-ink text-surface',
            state === 'upcoming' && 'bg-surface-2 text-ink-3',
          )}
        >
          {state === 'done' ? <Check className="size-4" /> : number}
        </span>
        <h2
          id={`${id}-title`}
          tabIndex={-1}
          className={cn('flex-1 text-xl outline-none', state === 'upcoming' && 'text-ink-3')}
        >
          {title}
          {state === 'done' && <span className="sr-only"> (done)</span>}
        </h2>
        {state === 'done' && onChange && (
          <button
            type="button"
            onClick={onChange}
            className="inline-flex min-h-11 items-center px-1 text-sm font-semibold underline underline-offset-4"
          >
            Change<span className="sr-only"> {title.toLowerCase()}</span>
          </button>
        )}
      </div>
      {state === 'done' && summary && (
        <div className="mt-2 pl-10 text-sm text-ink-2">{summary}</div>
      )}
      {state === 'current' && <div className="mt-4">{children}</div>}
    </section>
  );
}
