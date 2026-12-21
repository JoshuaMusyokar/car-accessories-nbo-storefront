'use client';
// Client component: desktop sidebar (instant) and the mobile "Filters" sheet (draft + live count).
// The sheet is a native <dialog>: focus is trapped, Esc closes it and the page behind is inert,
// with no dialog library.

import { SlidersHorizontal, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { Button } from '@/components/ui/button';
import { clientRequest } from '@/lib/api/client';
import { withQuery } from '@/lib/api/errors';
import { cleared, filterCount, href, toApiQuery, type CatalogueParams } from '@/lib/catalogue';
import { plural } from '@/lib/format';

import { useCatalogueNav } from './catalogue-nav';
import { FilterPanel, type FilterOptions } from './filter-panel';

interface Props {
  base: string;
  params: CatalogueParams;
  locked: (keyof CatalogueParams)[];
  options: FilterOptions;
}

export function DesktopFilters({ base, params, locked, options }: Props) {
  const { navigate } = useCatalogueNav();
  return (
    <FilterPanel
      params={params}
      locked={locked}
      options={options}
      instant
      onApply={(next) => navigate(href(base, next, {}, locked))}
    />
  );
}

export function MobileFilters({ base, params, locked, options, total }: Props & { total: number }) {
  const { navigate } = useCatalogueNav();
  const dialog = useRef<HTMLDialogElement>(null);
  const [draft, setDraft] = useState(params);
  const [count, setCount] = useState<number | null>(total);
  const [panelKey, setPanelKey] = useState(0);
  const active = filterCount(params, locked);

  // Live "Show N products" while the draft changes (debounced; old requests are cancelled).
  useEffect(() => {
    if (draft === params) {
      setCount(total);
      return;
    }
    setCount(null);
    const ctrl = new AbortController();
    const t = setTimeout(() => {
      clientRequest(withQuery('/products', { ...toApiQuery(draft), page: undefined, limit: 1 }), {
        signal: ctrl.signal,
      })
        .then(({ meta }) => setCount(meta?.total ?? null))
        .catch(() => setCount(null));
    }, 350);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [draft, params, total]);

  const open = () => {
    setDraft(params);
    setPanelKey((k) => k + 1);
    dialog.current?.showModal();
  };
  const close = () => dialog.current?.close();
  const apply = (next: CatalogueParams) => {
    close();
    navigate(href(base, next, {}, locked));
  };

  return (
    <>
      <Button
        variant="secondary"
        onClick={open}
        className="flex-1 lg:hidden"
        aria-haspopup="dialog"
      >
        <SlidersHorizontal aria-hidden className="size-4" />
        Filters{active > 0 && <span className="tabular">({active})</span>}
      </Button>
      {/* Tapping the backdrop closes it; keyboard users have Esc (native to <dialog>) and the Close button. */}
      {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions */}
      <dialog
        ref={dialog}
        aria-labelledby="filters-title"
        onClick={(e) => e.target === dialog.current && close()}
        className="m-0 mt-auto h-[92dvh] max-h-none w-full max-w-none rounded-t-card bg-surface p-0 text-ink backdrop:bg-black/50 open:flex open:flex-col"
      >
        <div className="flex items-center justify-between border-b border-line px-4 py-2">
          <h2 id="filters-title" className="text-xl">
            Filters
          </h2>
          <Button variant="ghost" size="icon" onClick={close}>
            <X aria-hidden className="size-5" />
            <span className="sr-only">Close filters</span>
          </Button>
        </div>
        <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-4">
          <FilterPanel
            key={panelKey}
            params={draft}
            locked={locked}
            options={options}
            instant={false}
            onApply={apply}
            onDraftChange={setDraft}
          />
        </div>
        <div className="flex gap-3 border-t border-line px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
          <Button
            variant="secondary"
            size="lg"
            onClick={() => {
              setDraft(cleared(draft, locked));
              setPanelKey((k) => k + 1);
            }}
          >
            Clear
          </Button>
          <Button size="lg" block onClick={() => apply(draft)}>
            <span aria-live="polite">
              {count === null ? 'Show results' : `Show ${plural(count, 'product')}`}
            </span>
          </Button>
        </div>
      </dialog>
    </>
  );
}
