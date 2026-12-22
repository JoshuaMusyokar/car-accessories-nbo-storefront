'use client';
// Client component: shows the car saved on this device (localStorage), with one tap to its
// accessories and a button to forget it.

import { Car, X } from 'lucide-react';
import Link from 'next/link';

import { cn } from '@/lib/cn';
import { saveCar, savedCarLabel, savedCarQuery } from '@/lib/vehicle';

import { useSavedCar } from './use-saved-car';

export function MyCarChip({ className }: { className?: string }) {
  const car = useSavedCar();
  if (!car) return null;
  const label = savedCarLabel(car);
  return (
    <div
      data-my-car
      className={cn(
        'inline-flex max-w-full items-center rounded-full border border-frame-line bg-frame-2 text-sm text-on-frame',
        className,
      )}
    >
      <Link
        href={`/shop?${savedCarQuery(car)}`}
        className="inline-flex min-h-11 min-w-0 items-center gap-2 rounded-l-full py-1 pr-1 pl-3 hover:text-accent"
      >
        <Car aria-hidden className="size-4 shrink-0 text-accent" />
        <span className="truncate">
          <span className="sr-only">Accessories for my </span>
          {label}
        </span>
      </Link>
      <button
        type="button"
        onClick={() => saveCar(null)}
        className="inline-flex size-11 shrink-0 items-center justify-center rounded-r-full text-on-frame-2 hover:text-on-frame"
      >
        <X aria-hidden className="size-4" />
        <span className="sr-only">Forget my car ({label})</span>
      </button>
    </div>
  );
}
