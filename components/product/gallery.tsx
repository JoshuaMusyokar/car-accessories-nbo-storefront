'use client';
// Client component: swipe/scroll position, thumbnails, keyboard arrows and the full-screen viewer.
// Swiping itself is CSS scroll snap, so it works before this script loads.

import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react';

import { PLACEHOLDER_IMAGE, srcSetOf } from '@/components/ui/api-image';
import type { ImageDto } from '@/lib/api/types';
import { cn } from '@/lib/cn';

const ROUND_BTN =
  'inline-flex size-11 items-center justify-center rounded-full border border-line bg-surface/95 text-ink shadow-sm hover:bg-surface disabled:opacity-0';

export function Gallery({ images, name }: { images: ImageDto[]; name: string }) {
  const track = useRef<HTMLDivElement>(null);
  const viewer = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  const count = images.length;
  const altOf = (img: ImageDto, i: number) =>
    img.alt ?? (count > 1 ? `${name}, picture ${i + 1} of ${count}` : name);

  // The visible slide follows the scroll position (swipe, buttons, thumbnails, keys).
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const onScroll = () => setIndex(Math.round(el.scrollLeft / Math.max(el.clientWidth, 1)));
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => el.removeEventListener('scroll', onScroll);
  }, []);

  const go = useCallback(
    (i: number) => {
      const el = track.current;
      if (!el || count === 0) return;
      const next = Math.max(0, Math.min(count - 1, i));
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      el.scrollTo({ left: next * el.clientWidth, behavior: reduce ? 'auto' : 'smooth' });
      setIndex(next);
    },
    [count],
  );

  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      go(index + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      go(index - 1);
    }
  };

  if (count === 0) {
    return (
      <div className="aspect-square overflow-hidden rounded-card bg-surface-2">
        {/* eslint-disable-next-line @next/next/no-img-element -- static placeholder */}
        <img src={PLACEHOLDER_IMAGE} alt="" className="size-full object-contain p-10" />
        <span className="sr-only">No picture yet</span>
      </div>
    );
  }

  const current = images[Math.min(index, count - 1)]!;

  return (
    <div>
      <div className="relative">
        {/* A scrollable region must be focusable for keyboard users (WCAG 2.1.1); arrow keys move
            between pictures, as in the APG carousel pattern. */}
        {/* eslint-disable jsx-a11y/no-noninteractive-element-interactions, jsx-a11y/no-noninteractive-tabindex -- see above */}
        <div
          ref={track}
          tabIndex={0}
          onKeyDown={onKey}
          role="region"
          aria-roledescription="carousel"
          aria-label={`Pictures of ${name}`}
          className="flex snap-x snap-mandatory [scrollbar-width:none] overflow-x-auto overscroll-x-contain rounded-card bg-surface-2 focus-visible:outline-offset-2 [&::-webkit-scrollbar]:hidden"
        >
          {images.map((img, i) => (
            <div
              key={img.url}
              className="aspect-square w-full shrink-0 snap-center"
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${count}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized by the API */}
              <img
                src={img.mediumUrl}
                srcSet={srcSetOf(img)}
                sizes="(min-width: 1280px) 640px, (min-width: 1024px) 50vw, 100vw"
                alt={altOf(img, i)}
                loading={i === 0 ? 'eager' : 'lazy'}
                fetchPriority={i === 0 ? 'high' : undefined}
                decoding="async"
                className="size-full object-contain p-4"
              />
            </div>
          ))}
        </div>
        {/* eslint-enable jsx-a11y/no-noninteractive-element-interactions, jsx-a11y/no-noninteractive-tabindex */}

        <button
          type="button"
          onClick={() => viewer.current?.showModal()}
          className={cn(ROUND_BTN, 'absolute top-3 right-3')}
        >
          <Expand aria-hidden className="size-5" />
          <span className="sr-only">View full size</span>
        </button>
        {count > 1 && (
          <>
            <span
              aria-hidden
              className="absolute bottom-3 left-3 rounded-full bg-frame/80 px-2.5 py-1 text-xs font-semibold text-on-frame tabular"
            >
              {index + 1} / {count}
            </span>
            <button
              type="button"
              onClick={() => go(index - 1)}
              disabled={index === 0}
              className={cn(
                ROUND_BTN,
                'absolute top-1/2 left-3 hidden -translate-y-1/2 md:inline-flex',
              )}
            >
              <ChevronLeft aria-hidden className="size-5" />
              <span className="sr-only">Previous picture</span>
            </button>
            <button
              type="button"
              onClick={() => go(index + 1)}
              disabled={index === count - 1}
              className={cn(
                ROUND_BTN,
                'absolute top-1/2 right-3 hidden -translate-y-1/2 md:inline-flex',
              )}
            >
              <ChevronRight aria-hidden className="size-5" />
              <span className="sr-only">Next picture</span>
            </button>
          </>
        )}
      </div>

      {count > 1 && (
        <ul
          aria-label="Choose a picture"
          className="mt-3 flex [scrollbar-width:none] gap-2 overflow-x-auto pb-1"
        >
          {images.map((img, i) => (
            <li key={img.url} className="shrink-0">
              <button
                type="button"
                onClick={() => go(i)}
                aria-current={i === index ? 'true' : undefined}
                className={cn(
                  'block size-16 overflow-hidden rounded-btn border-2 bg-surface-2 md:size-20',
                  i === index ? 'border-accent' : 'border-transparent hover:border-line',
                )}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized thumbnail */}
                <img
                  src={img.thumbUrl}
                  alt=""
                  loading="lazy"
                  className="size-full object-contain p-1"
                />
                <span className="sr-only">Show picture {i + 1}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {/* Full-screen viewer: native <dialog> (Esc closes, focus stays inside); pinch-zoom is the browser's. */}
      <dialog
        ref={viewer}
        aria-label={`${name}: full size`}
        className="m-0 h-dvh max-h-none w-screen max-w-none bg-frame p-0 backdrop:bg-black open:flex open:flex-col"
      >
        <div className="flex items-center justify-between px-3 py-2 text-on-frame">
          <span className="text-sm tabular">{count > 1 ? `${index + 1} / ${count}` : ''}</span>
          <button
            type="button"
            onClick={() => viewer.current?.close()}
            className="inline-flex size-11 items-center justify-center rounded-full hover:bg-frame-2"
          >
            <X aria-hidden className="size-6" />
            <span className="sr-only">Close</span>
          </button>
        </div>
        <div className="relative flex min-h-0 flex-1 items-center justify-center">
          {/* eslint-disable-next-line @next/next/no-img-element -- the 1600 px original from the API */}
          <img
            src={current.url}
            alt={altOf(current, index)}
            className="max-h-full max-w-full object-contain"
          />
          {count > 1 && (
            <>
              <button
                type="button"
                onClick={() => go(index - 1)}
                disabled={index === 0}
                className={cn(ROUND_BTN, 'absolute left-3')}
              >
                <ChevronLeft aria-hidden className="size-5" />
                <span className="sr-only">Previous picture</span>
              </button>
              <button
                type="button"
                onClick={() => go(index + 1)}
                disabled={index === count - 1}
                className={cn(ROUND_BTN, 'absolute right-3')}
              >
                <ChevronRight aria-hidden className="size-5" />
                <span className="sr-only">Next picture</span>
              </button>
            </>
          )}
        </div>
      </dialog>
    </div>
  );
}
