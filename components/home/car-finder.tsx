'use client';
// Client component: the model list loads when a make is picked, and the selection becomes a /shop URL.
// Without JavaScript the form still submits make and year as a plain GET.

import { Car } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useId, useState, type FormEvent } from 'react';

import { Button } from '@/components/ui/button';
import { clientGet } from '@/lib/api/client';
import { errorMessage, withQuery } from '@/lib/api/errors';
import type { PublicMakeDto, PublicModelDto } from '@/lib/api/types';

/** Model years offered: next year back to 1990 (the API accepts 1950–2100). */
function yearOptions(): number[] {
  const next = new Date().getFullYear() + 1;
  return Array.from({ length: next - 1990 + 1 }, (_, i) => next - i);
}

const SELECT =
  'h-12 w-full appearance-none rounded-btn border border-frame-line bg-frame bg-[url("data:image/svg+xml,%3Csvg%20xmlns=%27http://www.w3.org/2000/svg%27%20viewBox=%270%200%2024%2024%27%20fill=%27none%27%20stroke=%27%23b5b8be%27%20stroke-width=%272%27%3E%3Cpath%20d=%27m6%209%206%206%206-6%27/%3E%3C/svg%3E")] bg-[length:20px] bg-[right_12px_center] bg-no-repeat pr-10 pl-3 text-[16px] text-on-frame disabled:opacity-50';

type ModelsState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; models: PublicModelDto[] };

export function CarFinder({ makes }: { makes: PublicMakeDto[] }) {
  const router = useRouter();
  const ids = useId();
  const [make, setMake] = useState('');
  const [model, setModel] = useState('');
  const [year, setYear] = useState('');
  const [models, setModels] = useState<ModelsState>({ status: 'idle' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    setModel('');
    if (!make) {
      setModels({ status: 'idle' });
      return;
    }
    const ctrl = new AbortController();
    setModels({ status: 'loading' });
    clientGet<PublicModelDto[]>(`/vehicles/makes/${encodeURIComponent(make)}/models`, ctrl.signal)
      .then((list) => setModels({ status: 'ready', models: list }))
      .catch((err: unknown) => {
        if ((err as Error).name !== 'AbortError')
          setModels({ status: 'error', message: errorMessage(err) });
      });
    return () => ctrl.abort();
  }, [make, attempt]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    router.push(withQuery('/shop', { make, model, year: make ? year : undefined }));
  };

  // Featured makes first, then the rest alphabetically.
  const sorted = [...makes].sort(
    (a, b) => Number(b.isFeatured) - Number(a.isFeatured) || a.name.localeCompare(b.name),
  );
  const featuredCount = sorted.filter((m) => m.isFeatured).length;

  return (
    <form
      action="/shop"
      method="get"
      onSubmit={submit}
      aria-labelledby={`${ids}-title`}
      className="rounded-card bg-frame-2 p-4 text-on-frame shadow-lg md:p-6"
    >
      <h2 id={`${ids}-title`} className="flex items-center gap-2 text-xl">
        <Car aria-hidden className="size-6 text-accent" />
        Shop by car
      </h2>
      <p className="mt-1 text-sm text-on-frame-2">
        Pick your car to see accessories that fit. Universal items always show.
      </p>
      <div className="mt-4 grid gap-3 md:grid-cols-[1fr_1fr_0.7fr_auto] md:items-end">
        <div>
          <label htmlFor={`${ids}-make`} className="mb-1 block text-sm font-medium">
            Make
          </label>
          <select
            id={`${ids}-make`}
            name="make"
            value={make}
            onChange={(e) => setMake(e.target.value)}
            className={SELECT}
          >
            <option value="">Select make</option>
            {featuredCount > 0 && featuredCount < sorted.length ? (
              <>
                <optgroup label="Popular">
                  {sorted.slice(0, featuredCount).map((m) => (
                    <option key={m.id} value={m.slug}>
                      {m.name}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="All makes">
                  {sorted.slice(featuredCount).map((m) => (
                    <option key={m.id} value={m.slug}>
                      {m.name}
                    </option>
                  ))}
                </optgroup>
              </>
            ) : (
              sorted.map((m) => (
                <option key={m.id} value={m.slug}>
                  {m.name}
                </option>
              ))
            )}
          </select>
        </div>
        <div>
          <label htmlFor={`${ids}-model`} className="mb-1 block text-sm font-medium">
            Model <span className="font-normal text-on-frame-2">(optional)</span>
          </label>
          <select
            id={`${ids}-model`}
            name="model"
            value={model}
            onChange={(e) => setModel(e.target.value)}
            disabled={models.status !== 'ready' || models.models.length === 0}
            aria-describedby={models.status === 'error' ? `${ids}-model-error` : undefined}
            className={SELECT}
          >
            <option value="">
              {models.status === 'loading'
                ? 'Loading models…'
                : models.status === 'ready' && models.models.length === 0
                  ? 'No models listed'
                  : 'All models'}
            </option>
            {models.status === 'ready' &&
              models.models.map((m) => (
                <option key={m.id} value={m.slug}>
                  {m.name}
                </option>
              ))}
          </select>
        </div>
        <div>
          <label htmlFor={`${ids}-year`} className="mb-1 block text-sm font-medium">
            Year <span className="font-normal text-on-frame-2">(optional)</span>
          </label>
          <select
            id={`${ids}-year`}
            name="year"
            value={year}
            onChange={(e) => setYear(e.target.value)}
            disabled={!make}
            className={SELECT}
          >
            <option value="">Any year</option>
            {yearOptions().map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>
        <Button type="submit" size="lg" disabled={!make} className="md:min-w-44">
          Find accessories
        </Button>
      </div>
      <div aria-live="polite" className="text-sm">
        {models.status === 'error' && (
          <p id={`${ids}-model-error`} className="mt-3 text-on-frame">
            Couldn’t load models: {models.message}{' '}
            <button
              type="button"
              onClick={() => setAttempt((n) => n + 1)}
              className="min-h-11 font-semibold text-accent underline underline-offset-4"
            >
              Try again
            </button>
          </p>
        )}
      </div>
    </form>
  );
}
