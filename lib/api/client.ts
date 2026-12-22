import { networkError, unwrap } from './errors';
import type { PageMeta } from './types';

/**
 * Browser-side API access for interactive leaves.
 * Never cached by the browser. The cart token is added by lib/api/cart.ts; the auth header in Phase 5.
 */
const BASE = (process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1').replace(
  /\/+$/,
  '',
);

export interface ClientRequest {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  body?: unknown;
  headers?: Record<string, string>;
  signal?: AbortSignal;
}

export async function clientRequest<T>(
  path: string,
  { method = 'GET', body, headers, signal }: ClientRequest = {},
): Promise<{ data: T; meta?: PageMeta }> {
  let res: Response;
  try {
    res = await fetch(`${BASE}${path}`, {
      method,
      headers: {
        Accept: 'application/json',
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      cache: 'no-store',
      signal,
    });
  } catch (err) {
    if ((err as Error).name === 'AbortError') throw err;
    throw networkError();
  }
  return unwrap<T>(res);
}

export async function clientGet<T>(path: string, signal?: AbortSignal): Promise<T> {
  return (await clientRequest<T>(path, { signal })).data;
}

/**
 * Fire-and-forget POST with no body (view counting). sendBeacon survives the page closing and
 * needs no CORS preflight; fetch with keepalive is the fallback. Failures are ignored on purpose.
 */
export function beacon(path: string): void {
  const url = `${BASE}${path}`;
  try {
    if (navigator.sendBeacon?.(url)) return;
  } catch {
    // fall through
  }
  fetch(url, { method: 'POST', keepalive: true, mode: 'no-cors' }).catch(() => undefined);
}
