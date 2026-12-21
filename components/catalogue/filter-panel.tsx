'use client';
// Client component: interactive filter controls. On desktop changes apply at once; in the mobile
// sheet they collect in a draft until "Show N products".

import { useEffect, useId, useState, type FormEvent, type ReactNode } from 'react';

import { Button } from '@/components/ui/button';
import { useModels } from '@/components/vehicle/use-models';
import { withChanges, type CatalogueParams, type ParamChanges } from '@/lib/catalogue';
import { cn } from '@/lib/cn';
import { saveCar } from '@/lib/vehicle';

import { NATIVE_SELECT } from './sort-select';

export interface FilterOptions {
  categories: { slug: string; name: string; depth: number }[];
  brands: { slug: string; name: string; count: number }[];
  makes: { slug: string; name: string }[];
}

const BRANDS_COLLAPSED = 8;

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="border-b border-line py-4 first:pt-0 last:border-b-0">
      <legend className="float-left mb-2 w-full font-display text-base font-semibold">
        {title}
      </legend>
      <div className="clear-left">{children}</div>
    </fieldset>
  );
}

function Check({
  label,
  checked,
  onChange,
  hint,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  hint?: string;
}) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="size-5 shrink-0 accent-[var(--accent)]"
      />
      <span className="flex-1">{label}</span>
      {hint && <span className="text-xs text-ink-3 tabular">{hint}</span>}
    </label>
  );
}

/** Next year back to 1990, newest first. */
const YEARS = (() => {
  const next = new Date().getFullYear() + 1;
  return Array.from({ length: next - 1990 + 1 }, (_, i) => next - i);
})();

export function FilterPanel({
  params,
  locked,
  options,
  instant,
  onApply,
  onDraftChange,
}: {
  params: CatalogueParams;
  locked: (keyof CatalogueParams)[];
  options: FilterOptions;
  /** Desktop: every change applies at once. Sheet: changes collect in a draft. */
  instant: boolean;
  onApply: (next: CatalogueParams) => void;
  /** Sheet only: told about every draft change (for the live result count). */
  onDraftChange?: (draft: CatalogueParams) => void;
}) {
  const ids = useId();
  const [draft, setDraft] = useState(params);
  const [minPrice, setMinPrice] = useState(params.minPrice?.toString() ?? '');
  const [maxPrice, setMaxPrice] = useState(params.maxPrice?.toString() ?? '');
  const [allBrands, setAllBrands] = useState(false);
  const { state: models, retry } = useModels(draft.make);

  // A new URL (applied elsewhere: chips, back button) replaces the draft.
  useEffect(() => {
    setDraft(params);
    setMinPrice(params.minPrice?.toString() ?? '');
    setMaxPrice(params.maxPrice?.toString() ?? '');
  }, [params]);

  const commit = (changes: ParamChanges) => {
    const next = withChanges(draft, changes);
    setDraft(next);
    onDraftChange?.(next);
    if (instant) apply(next);
  };

  /** Applies a state and remembers a newly chosen car. */
  const apply = (next: CatalogueParams) => {
    if (next.make && !locked.includes('make')) {
      const make = options.makes.find((m) => m.slug === next.make);
      const model =
        models.status === 'ready' ? models.models.find((m) => m.slug === next.model) : undefined;
      if (make)
        saveCar({
          make: make.slug,
          makeName: make.name,
          ...(model ? { model: model.slug, modelName: model.name } : {}),
          ...(next.year ? { year: next.year } : {}),
        });
    }
    onApply(next);
  };

  const priceChanges = (): ParamChanges => {
    const read = (v: string) => (/^\d{1,8}$/.test(v.trim()) ? Number(v.trim()) : undefined);
    let lo = read(minPrice);
    let hi = read(maxPrice);
    if (lo !== undefined && hi !== undefined && lo > hi) [lo, hi] = [hi, lo];
    return { minPrice: lo, maxPrice: hi };
  };

  const submitPrice = (e: FormEvent) => {
    e.preventDefault();
    commit(priceChanges());
  };

  const brands = allBrands ? options.brands : options.brands.slice(0, BRANDS_COLLAPSED);
  const showCar = !locked.includes('make') && options.makes.length > 0;
  const showModel = showCar || (locked.includes('make') && !locked.includes('model'));
  // Car landing pages fix the make (and model) in the path, but the year stays selectable.
  const showCarSection = showModel || (locked.includes('make') && !locked.includes('year'));

  return (
    <div>
      <Section title="Availability">
        <Check
          label="In stock only"
          checked={draft.inStock}
          onChange={(v) => commit({ inStock: v })}
        />
        <Check label="On sale" checked={draft.onSale} onChange={(v) => commit({ onSale: v })} />
      </Section>

      {showCarSection && (
        <Section title="Fits my car">
          <div className="space-y-3">
            {showCar && (
              <div>
                <label htmlFor={`${ids}-make`} className="mb-1 block text-sm text-ink-2">
                  Make
                </label>
                <select
                  id={`${ids}-make`}
                  value={draft.make ?? ''}
                  onChange={(e) => commit({ make: e.target.value || undefined, model: undefined })}
                  className={NATIVE_SELECT}
                >
                  <option value="">Any make</option>
                  {options.makes.map((m) => (
                    <option key={m.slug} value={m.slug}>
                      {m.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
            {showModel && (
              <div>
                <label htmlFor={`${ids}-model`} className="mb-1 block text-sm text-ink-2">
                  Model
                </label>
                <select
                  id={`${ids}-model`}
                  value={draft.model ?? ''}
                  onChange={(e) => commit({ model: e.target.value || undefined })}
                  disabled={models.status !== 'ready' || models.models.length === 0}
                  className={NATIVE_SELECT}
                >
                  <option value="">
                    {models.status === 'loading' ? 'Loading models…' : 'Any model'}
                  </option>
                  {models.status === 'ready' &&
                    models.models.map((m) => (
                      <option key={m.slug} value={m.slug}>
                        {m.name}
                      </option>
                    ))}
                </select>
                {models.status === 'error' && (
                  <p role="alert" className="mt-1 text-xs text-ink-2">
                    Couldn’t load models.{' '}
                    <button
                      type="button"
                      onClick={retry}
                      className="min-h-11 font-semibold underline"
                    >
                      Try again
                    </button>
                  </p>
                )}
              </div>
            )}
            <div>
              <label htmlFor={`${ids}-year`} className="mb-1 block text-sm text-ink-2">
                Year
              </label>
              <select
                id={`${ids}-year`}
                value={draft.year?.toString() ?? ''}
                onChange={(e) =>
                  commit({ year: e.target.value ? Number(e.target.value) : undefined })
                }
                disabled={!draft.make}
                className={NATIVE_SELECT}
              >
                <option value="">Any year</option>
                {YEARS.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>
            <p className="text-xs text-ink-3">Universal accessories always show.</p>
          </div>
        </Section>
      )}

      {!locked.includes('category') && options.categories.length > 0 && (
        <Section title="Category">
          <label htmlFor={`${ids}-category`} className="sr-only">
            Category
          </label>
          <select
            id={`${ids}-category`}
            value={draft.category ?? ''}
            onChange={(e) => commit({ category: e.target.value || undefined })}
            className={NATIVE_SELECT}
          >
            <option value="">All categories</option>
            {options.categories.map((c) => (
              <option key={c.slug} value={c.slug}>
                {'\u2003'.repeat(c.depth)}
                {c.name}
              </option>
            ))}
          </select>
        </Section>
      )}

      {!locked.includes('brand') && options.brands.length > 0 && (
        <Section title="Brand">
          {brands.map((b) => (
            <Check
              key={b.slug}
              label={b.name}
              hint={String(b.count)}
              checked={draft.brand.includes(b.slug)}
              onChange={(v) =>
                commit({
                  brand: v ? [...draft.brand, b.slug] : draft.brand.filter((x) => x !== b.slug),
                })
              }
            />
          ))}
          {options.brands.length > BRANDS_COLLAPSED && (
            <button
              type="button"
              onClick={() => setAllBrands((v) => !v)}
              aria-expanded={allBrands}
              className="min-h-11 text-sm font-semibold underline underline-offset-4"
            >
              {allBrands ? 'Show fewer brands' : `Show all ${options.brands.length} brands`}
            </button>
          )}
        </Section>
      )}

      <Section title="Price (KSh)">
        <form onSubmit={submitPrice} className="flex items-end gap-2">
          <div className="min-w-0 flex-1">
            <label htmlFor={`${ids}-min`} className="mb-1 block text-xs text-ink-2">
              Min
            </label>
            <input
              id={`${ids}-min`}
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={8}
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              onBlur={() => !instant && commit(priceChanges())}
              placeholder="0"
              className="h-11 w-full rounded-btn border border-line bg-surface px-3 text-[16px] tabular md:text-sm"
            />
          </div>
          <span aria-hidden className="pb-3 text-ink-3">
            –
          </span>
          <div className="min-w-0 flex-1">
            <label htmlFor={`${ids}-max`} className="mb-1 block text-xs text-ink-2">
              Max
            </label>
            <input
              id={`${ids}-max`}
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={8}
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              onBlur={() => !instant && commit(priceChanges())}
              placeholder="Any"
              className="h-11 w-full rounded-btn border border-line bg-surface px-3 text-[16px] tabular md:text-sm"
            />
          </div>
          {instant && (
            <Button type="submit" variant="secondary" className={cn('shrink-0')}>
              Go
            </Button>
          )}
        </form>
      </Section>
    </div>
  );
}
