'use client';
// Client component: reads the saved car from this device (localStorage) to offer a one-tap filter.

import { Car } from 'lucide-react';

import { useSavedCar } from '@/components/vehicle/use-saved-car';
import { href, type CatalogueParams } from '@/lib/catalogue';
import { savedCarLabel } from '@/lib/vehicle';

import { NavLink } from './catalogue-nav';

/** Shown when no car filter is applied and the shopper has saved one. */
export function MyCarToggle({
  base,
  params,
  locked,
}: {
  base: string;
  params: CatalogueParams;
  locked: (keyof CatalogueParams)[];
}) {
  const car = useSavedCar();
  if (!car || params.make) return null;
  return (
    <NavLink
      href={href(base, params, { make: car.make, model: car.model, year: car.year }, locked)}
      className="inline-flex min-h-11 items-center gap-2 rounded-btn bg-accent-soft px-3 text-sm font-semibold text-ink hover:bg-accent/20"
    >
      <Car aria-hidden className="size-4" />
      Only show items that fit my {savedCarLabel(car)}
    </NavLink>
  );
}
