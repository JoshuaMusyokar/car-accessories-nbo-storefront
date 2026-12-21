import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

export type BadgeTone = 'neutral' | 'accent' | 'sale' | 'success' | 'warning' | 'dark';

const TONES: Record<BadgeTone, string> = {
  neutral: 'bg-surface-2 text-ink-2',
  accent: 'bg-accent-soft text-ink',
  sale: 'bg-sale text-white',
  success: 'bg-surface text-success ring-1 ring-line',
  warning: 'bg-surface text-warning ring-1 ring-line',
  dark: 'bg-frame text-on-frame',
};

/** Short labels. Status badges carry text, never colour alone. */
export function Badge({
  tone = 'neutral',
  className,
  children,
}: {
  tone?: BadgeTone;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs leading-5 font-semibold',
        TONES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
