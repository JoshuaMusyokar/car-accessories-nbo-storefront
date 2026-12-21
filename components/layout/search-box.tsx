'use client';
// Client component: search-as-you-type suggestions (ARIA 1.2 combobox). Without JavaScript it is a
// plain GET form to /shop?q=, so search always works.

import { Search } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';

import { srcSetOf, PLACEHOLDER_IMAGE } from '@/components/ui/api-image';
import { clientGet } from '@/lib/api/client';
import { withQuery } from '@/lib/api/errors';
import type { SuggestDto } from '@/lib/api/types';
import { cn } from '@/lib/cn';
import { formatKsh } from '@/lib/format';

const MIN_CHARS = 2;
const DEBOUNCE_MS = 250;

type Option = { id: string; href: string };

export function SearchBox({
  id = 'site-search',
  className,
  defaultValue = '',
}: {
  /** Must be unique on the page; the phone header keeps the default (the bottom bar focuses it). */
  id?: string;
  className?: string;
  defaultValue?: string;
}) {
  const router = useRouter();
  const listId = useId();
  const root = useRef<HTMLFormElement>(null);
  const [value, setValue] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const [result, setResult] = useState<SuggestDto | null>(null);
  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle');
  const [active, setActive] = useState(-1);

  const term = value.trim();

  useEffect(() => {
    if (term.length < MIN_CHARS) {
      setResult(null);
      setStatus('idle');
      return;
    }
    const ctrl = new AbortController();
    const t = setTimeout(() => {
      setStatus('loading');
      clientGet<SuggestDto>(withQuery('/products/suggest', { q: term }), ctrl.signal)
        .then((r) => {
          setResult(r);
          setStatus('idle');
          setActive(-1);
        })
        .catch((err: unknown) => {
          if ((err as Error).name !== 'AbortError') setStatus('error');
        });
    }, DEBOUNCE_MS);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [term]);

  // Close when focus or a tap goes elsewhere.
  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, []);

  const options: Option[] = [
    ...(result?.products ?? []).map((p) => ({ id: `${listId}-p-${p.id}`, href: `/p/${p.slug}` })),
    ...(result?.categories ?? []).map((c) => ({
      id: `${listId}-c-${c.slug}`,
      href: `/c/${c.slug}`,
    })),
    ...(term.length >= MIN_CHARS
      ? [{ id: `${listId}-all`, href: withQuery('/shop', { q: term }) }]
      : []),
  ];
  const showList = open && term.length >= MIN_CHARS && (result !== null || status !== 'idle');

  const go = (href: string) => {
    setOpen(false);
    router.push(href);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setOpen(true);
      setActive((i) => Math.min(i + 1, options.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, -1));
    } else if (e.key === 'Escape') {
      if (open) {
        e.preventDefault();
        setOpen(false);
        setActive(-1);
      } else setValue('');
    } else if (e.key === 'Enter' && showList && active >= 0 && options[active]) {
      e.preventDefault();
      go(options[active].href);
    }
  };

  const activeId = showList && active >= 0 ? options[active]?.id : undefined;
  const optionClass = (optId: string) =>
    cn(
      'flex min-h-11 w-full items-center gap-3 px-3 py-2 text-left text-sm',
      optId === activeId ? 'bg-surface-2' : 'hover:bg-surface-2',
    );
  const count = (result?.products.length ?? 0) + (result?.categories.length ?? 0);

  return (
    <form
      ref={root}
      action="/shop"
      method="get"
      role="search"
      className={cn('relative', className)}
      onSubmit={(e) => {
        e.preventDefault();
        if (term) go(withQuery('/shop', { q: term }));
      }}
    >
      <label htmlFor={id} className="sr-only">
        Search products
      </label>
      <input
        id={id}
        name="q"
        type="search"
        role="combobox"
        aria-expanded={showList}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={activeId}
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKeyDown}
        placeholder="Search accessories, brands or SKU"
        autoComplete="off"
        enterKeyHint="search"
        maxLength={100}
        className="h-11 w-full rounded-btn border border-frame-line bg-frame-2 pr-12 pl-4 text-[16px] text-on-frame placeholder:text-on-frame-2 focus:border-accent focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-accent"
      />
      <button
        type="submit"
        className="absolute top-0 right-0 inline-flex size-11 items-center justify-center rounded-r-btn bg-accent text-on-accent hover:bg-accent-hover"
      >
        <Search aria-hidden className="size-5" />
        <span className="sr-only">Search</span>
      </button>

      <p className="sr-only" aria-live="polite">
        {showList && status === 'idle' && result
          ? count === 0
            ? 'No suggestions'
            : `${count} suggestions; use the arrow keys to choose`
          : ''}
      </p>

      <div
        className={cn(
          'absolute inset-x-0 top-full z-50 mt-1 max-h-[70dvh] overflow-y-auto rounded-card border border-line bg-surface text-ink shadow-xl',
          !showList && 'hidden',
        )}
      >
        <ul id={listId} role="listbox" aria-label="Search suggestions">
          {result?.products.map((p) => {
            const optId = `${listId}-p-${p.id}`;
            return (
              <li key={optId} id={optId} role="option" aria-selected={optId === activeId}>
                <button
                  type="button"
                  tabIndex={-1}
                  onClick={() => go(`/p/${p.slug}`)}
                  className={optionClass(optId)}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized thumbnail from the API */}
                  <img
                    src={p.image?.thumbUrl ?? PLACEHOLDER_IMAGE}
                    srcSet={p.image ? srcSetOf(p.image) : undefined}
                    sizes="40px"
                    alt=""
                    className="size-10 shrink-0 rounded-sm bg-surface-2 object-contain"
                  />
                  <span className="line-clamp-2 flex-1">{p.name}</span>
                  <span className={cn('shrink-0 font-semibold tabular', p.onSale && 'text-sale')}>
                    {formatKsh(p.price)}
                  </span>
                </button>
              </li>
            );
          })}
          {result?.categories.map((c) => {
            const optId = `${listId}-c-${c.slug}`;
            return (
              <li key={optId} id={optId} role="option" aria-selected={optId === activeId}>
                <button
                  type="button"
                  tabIndex={-1}
                  onClick={() => go(`/c/${c.slug}`)}
                  className={optionClass(optId)}
                >
                  <span className="text-ink-3">In category</span>
                  <span className="font-semibold">{c.name}</span>
                </button>
              </li>
            );
          })}
          {term.length >= MIN_CHARS && (
            <li id={`${listId}-all`} role="option" aria-selected={`${listId}-all` === activeId}>
              <button
                type="button"
                tabIndex={-1}
                onClick={() => go(withQuery('/shop', { q: term }))}
                className={cn(optionClass(`${listId}-all`), 'border-t border-line font-semibold')}
              >
                <Search aria-hidden className="size-4" />
                See all results for “{term}”
              </button>
            </li>
          )}
        </ul>
        {status === 'loading' && !result && (
          <p className="px-3 py-3 text-sm text-ink-2">Searching…</p>
        )}
        {status === 'error' && (
          <p className="px-3 py-3 text-sm text-ink-2">
            Suggestions aren’t available right now. Press Enter to search.
          </p>
        )}
      </div>
    </form>
  );
}
