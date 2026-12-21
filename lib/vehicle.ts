/**
 * The shopper's saved car ("My car"), kept in localStorage. Not sensitive; the app works without it
 * (private mode, storage full), so every access is wrapped.
 */
import { carLabel } from './catalogue';

export interface SavedCar {
  make: string;
  makeName: string;
  model?: string;
  modelName?: string;
  year?: number;
}

const KEY = 'can_my_car';
const EVENT = 'can:my-car';
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Validates whatever is in storage; anything malformed counts as no car. */
export function parseSavedCar(raw: string | null): SavedCar | null {
  if (!raw) return null;
  try {
    const v = JSON.parse(raw) as Partial<SavedCar>;
    if (typeof v.make !== 'string' || !SLUG.test(v.make) || typeof v.makeName !== 'string')
      return null;
    const car: SavedCar = { make: v.make, makeName: v.makeName.slice(0, 60) };
    if (typeof v.model === 'string' && SLUG.test(v.model) && typeof v.modelName === 'string') {
      car.model = v.model;
      car.modelName = v.modelName.slice(0, 60);
    }
    if (typeof v.year === 'number' && Number.isInteger(v.year) && v.year >= 1950 && v.year <= 2100)
      car.year = v.year;
    return car;
  } catch {
    return null;
  }
}

export function savedCarLabel(car: SavedCar): string {
  return carLabel(car.makeName, car.modelName, car.year);
}

/** Query for /shop that filters by this car. */
export function savedCarQuery(car: SavedCar): string {
  const p = new URLSearchParams({ make: car.make });
  if (car.model) p.set('model', car.model);
  if (car.year) p.set('year', String(car.year));
  return p.toString();
}

export function readSavedCarRaw(): string | null {
  try {
    return window.localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export function saveCar(car: SavedCar | null): void {
  try {
    if (car) window.localStorage.setItem(KEY, JSON.stringify(car));
    else window.localStorage.removeItem(KEY);
  } catch {
    // Storage unavailable: the choice still applies to this page through the URL.
  }
  window.dispatchEvent(new Event(EVENT));
}

/** For useSyncExternalStore: other tabs (storage) and this tab (custom event). */
export function subscribeSavedCar(onChange: () => void): () => void {
  window.addEventListener('storage', onChange);
  window.addEventListener(EVENT, onChange);
  return () => {
    window.removeEventListener('storage', onChange);
    window.removeEventListener(EVENT, onChange);
  };
}
