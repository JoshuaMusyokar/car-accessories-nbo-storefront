import type { OrderDto } from '../api/types';

/**
 * One Idempotency-Key per order attempt. It is kept (sessionStorage, so a reload mid-attempt keeps
 * it) until an order is placed, so every retry of the same attempt, whether automatic after a
 * dropped connection or a second tap, names the same order. It is a random value, not a secret.
 */
const KEY = 'can_checkout_attempt';
const PATTERN = /^[A-Za-z0-9_-]{16,100}$/;

function newKey(): string {
  const bytes = new Uint8Array(24);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export function attemptKey(): string {
  try {
    const kept = sessionStorage.getItem(KEY);
    if (kept && PATTERN.test(kept)) return kept;
    const key = newKey();
    sessionStorage.setItem(KEY, key);
    return key;
  } catch {
    // Private mode without storage: one key per page view still covers retries and double taps.
    return (memoryKey ??= newKey());
  }
}

let memoryKey: string | undefined;

export function endAttempt(): void {
  memoryKey = undefined;
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    // ignore
  }
}

/**
 * The order just placed, held in memory for the confirmation page, so it shows at once without a
 * second request (guests could not fetch it without typing their phone again). Never stored.
 */
let placed: { orderNumber: string; order: OrderDto } | null = null;

export function rememberPlaced(order: OrderDto): void {
  placed = { orderNumber: order.orderNumber, order };
}

export function takePlaced(orderNumber: string) {
  return placed?.orderNumber === orderNumber ? placed.order : null;
}
