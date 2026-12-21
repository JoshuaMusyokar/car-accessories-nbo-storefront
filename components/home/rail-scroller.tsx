'use client';
// Client component: the previous/next buttons scroll the rail and disable at its ends.
// Swiping works without JavaScript (CSS scroll snap); the buttons are for mouse and keyboard users.

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';

import { cn } from '@/lib/cn';

const ARROW =
  'absolute top-1/2 z-10 hidden size-11 -translate-y-1/2 items-center justify-center rounded-full border border-line bg-surface text-ink shadow-sm hover:bg-surface-2 disabled:hidden md:inline-flex';

export function RailScroller({
  label,
  children,
  className,
  arrowsInside = false,
}: {
  /** Names the scroll region and the buttons ("Featured products"). */
  label: string;
  children: ReactNode;
  className?: string;
  /** Full-bleed rails (the hero) keep the buttons inside the viewport. */
  arrowsInside?: boolean;
}) {
  const ref = useRef<HTMLUListElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  const update = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    setEdges({
      start: el.scrollLeft <= 4,
      end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4,
    });
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    update();
    el.addEventListener('scroll', update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => {
      el.removeEventListener('scroll', update);
      ro.disconnect();
    };
  }, [update]);

  const scroll = (dir: 1 | -1) => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollBy({ left: dir * el.clientWidth * 0.9, behavior: reduce ? 'auto' : 'smooth' });
  };

  return (
    <div className="relative">
      <ul
        ref={ref}
        aria-label={label}
        className={cn(
          'flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto overscroll-x-contain pb-2 md:gap-4',
          '[scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
          className,
        )}
      >
        {children}
      </ul>
      <button
        type="button"
        onClick={() => scroll(-1)}
        disabled={edges.start}
        className={cn(ARROW, arrowsInside ? 'left-4' : '-left-3')}
      >
        <ChevronLeft aria-hidden className="size-5" />
        <span className="sr-only">Scroll {label} back</span>
      </button>
      <button
        type="button"
        onClick={() => scroll(1)}
        disabled={edges.end}
        className={cn(ARROW, arrowsInside ? 'right-4' : '-right-3')}
      >
        <ChevronRight aria-hidden className="size-5" />
        <span className="sr-only">Scroll {label} forward</span>
      </button>
    </div>
  );
}
