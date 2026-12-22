'use client';
// Client component: reads the saved car (browser storage) and lets the shopper pick one to check.
// The answer comes from the product's own fitment list, with the same rule as the catalogue filter.

import { CircleAlert, CircleCheck, CircleHelp } from 'lucide-react';
import { useEffect, useId, useState, type FormEvent } from 'react';

import { Button } from '@/components/ui/button';
import { useModels } from '@/components/vehicle/use-models';
import { useSavedCar } from '@/components/vehicle/use-saved-car';
import { NATIVE_SELECT } from '@/components/catalogue/sort-select';
import type { FitmentDto } from '@/lib/api/types';
import { whatsappHref } from '@/lib/format';
import { checkFit } from '@/lib/product';
import { saveCar, savedCarLabel } from '@/lib/vehicle';

const YEARS = (() => {
  const next = new Date().getFullYear() + 1;
  return Array.from({ length: next - 1990 + 1 }, (_, i) => next - i);
})();

export function FitCheck({
  fitments,
  whatsappNumber,
  product,
}: {
  fitments: FitmentDto[];
  whatsappNumber: string | null;
  /** For the "Ask us to confirm" WhatsApp message. */
  product: { name: string; sku: string; url: string };
}) {
  const car = useSavedCar();
  const [editing, setEditing] = useState(false);

  if (car && !editing) {
    const result = checkFit({ isUniversal: false, fitments }, car);
    const label = savedCarLabel(car);
    const tone =
      result.kind === 'fits'
        ? { Icon: CircleCheck, cls: 'border-success/40 bg-success/10', icon: 'text-success' }
        : result.kind === 'some-models'
          ? { Icon: CircleHelp, cls: 'border-warning/40 bg-warning/10', icon: 'text-warning' }
          : { Icon: CircleAlert, cls: 'border-warning/40 bg-warning/10', icon: 'text-warning' };
    return (
      <div role="status" className={`rounded-card border p-3 text-sm ${tone.cls}`}>
        <p className="flex gap-2 font-medium text-ink">
          <tone.Icon aria-hidden className={`mt-0.5 size-4 shrink-0 ${tone.icon}`} />
          <span>
            {result.kind === 'fits' && <>Fits your {label}</>}
            {result.kind === 'some-models' && (
              <>
                Fits some {car.makeName} models ({result.models.join(', ')}). Add your model to be
                sure.
              </>
            )}
            {result.kind === 'not-listed' && <>Not listed for your {label}</>}
          </span>
        </p>
        <p className="mt-1 flex flex-wrap gap-x-4 pl-6">
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="min-h-11 font-semibold underline underline-offset-4"
          >
            Change car
          </button>
          {result.kind !== 'fits' && whatsappNumber && (
            <a
              href={whatsappHref(
                whatsappNumber,
                `Hi, does ${product.name} (${product.sku}) fit a ${label}? ${product.url}`,
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4"
            >
              Ask us to confirm<span className="sr-only"> (opens WhatsApp)</span>
            </a>
          )}
        </p>
      </div>
    );
  }

  return <FitPicker fitments={fitments} onDone={() => setEditing(false)} />;
}

/** Make (from this product's fitments), model and year; saving makes it "My car" everywhere. */
function FitPicker({ fitments, onDone }: { fitments: FitmentDto[]; onDone: () => void }) {
  const ids = useId();
  const current = useSavedCar();
  const makes = [...new Map(fitments.map((f) => [f.make.slug, f.make])).values()].sort((a, b) =>
    a.name.localeCompare(b.name),
  );
  const [make, setMake] = useState(
    current?.make && makes.some((m) => m.slug === current.make) ? current.make : '',
  );
  const [model, setModel] = useState('');
  const [year, setYear] = useState('');
  const { state: models } = useModels(make || undefined);
  useEffect(() => setModel(''), [make]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const m = makes.find((x) => x.slug === make);
    if (!m) return;
    const md = models.status === 'ready' ? models.models.find((x) => x.slug === model) : undefined;
    saveCar({
      make: m.slug,
      makeName: m.name,
      ...(md ? { model: md.slug, modelName: md.name } : {}),
      ...(year ? { year: Number(year) } : {}),
    });
    onDone();
  };

  return (
    <form
      onSubmit={submit}
      aria-labelledby={`${ids}-t`}
      className="rounded-card border border-line bg-surface p-3"
    >
      <p id={`${ids}-t`} className="text-sm font-semibold text-ink">
        Check it fits your car
      </p>
      <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-[1fr_1fr_0.8fr_auto]">
        <div className="col-span-2 sm:col-span-1">
          <label htmlFor={`${ids}-make`} className="sr-only">
            Make
          </label>
          <select
            id={`${ids}-make`}
            value={make}
            onChange={(e) => setMake(e.target.value)}
            className={NATIVE_SELECT}
            required
          >
            <option value="">Make</option>
            {makes.map((m) => (
              <option key={m.slug} value={m.slug}>
                {m.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor={`${ids}-model`} className="sr-only">
            Model
          </label>
          <select
            id={`${ids}-model`}
            value={model}
            onChange={(e) => setModel(e.target.value)}
            disabled={models.status !== 'ready'}
            className={NATIVE_SELECT}
          >
            <option value="">
              {models.status === 'loading'
                ? 'Loading…'
                : models.status === 'error'
                  ? 'Models unavailable'
                  : 'Model'}
            </option>
            {models.status === 'ready' &&
              models.models.map((m) => (
                <option key={m.slug} value={m.slug}>
                  {m.name}
                </option>
              ))}
          </select>
        </div>
        <div>
          <label htmlFor={`${ids}-year`} className="sr-only">
            Year
          </label>
          <select
            id={`${ids}-year`}
            value={year}
            onChange={(e) => setYear(e.target.value)}
            disabled={!make}
            className={NATIVE_SELECT}
          >
            <option value="">Year</option>
            {YEARS.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>
        <Button
          type="submit"
          variant="secondary"
          className="col-span-2 sm:col-span-1"
          disabled={!make}
        >
          Check
        </Button>
      </div>
      {current && (
        <button
          type="button"
          onClick={onDone}
          className="mt-1 min-h-11 text-sm font-semibold underline underline-offset-4"
        >
          Keep {savedCarLabel(current)}
        </button>
      )}
    </form>
  );
}
