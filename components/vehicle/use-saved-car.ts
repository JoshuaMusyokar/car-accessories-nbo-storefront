'use client';

import { useMemo, useSyncExternalStore } from 'react';

import { parseSavedCar, readSavedCarRaw, subscribeSavedCar, type SavedCar } from '@/lib/vehicle';

/** The saved car, kept in sync across components and tabs. Null on the server and first render. */
export function useSavedCar(): SavedCar | null {
  // The raw string is the snapshot: stable between reads, so React does not re-render needlessly.
  const raw = useSyncExternalStore(subscribeSavedCar, readSavedCarRaw, () => null);
  return useMemo(() => parseSavedCar(raw), [raw]);
}
