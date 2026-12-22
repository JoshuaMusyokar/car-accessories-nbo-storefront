import { getAccessToken, refreshSession } from '../auth/session';
import { ApiError, networkError, unwrap } from './errors';
import type { PageMeta } from './types';

/**
 * Browser-side API access for interactive leaves. Never cached by the browser.
 * The access token comes from lib/auth/session.ts (memory only); the cart token from lib/api/cart.ts.
 */
const BASE = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1').replace(
  /\/+$/,
  '',
);

export interface ClientRequest {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  body?: unknown;
  headers?: Record<string, string>;
  signal?: AbortSignal;
  /**
   * `required`: send the shopper's access token (getting one from the refresh cookie first if
   * needed) and, on a 401, refresh once and retry. `optional`: send it when signed in (cart).
   */
  auth?: 'required' | 'optional';
}

async function send(
  path: string,
  { method = 'GET', body, headers, signal }: ClientRequest,
  token: string | null,
): Promise<Response> {
  try {
    return await fetch(`${BASE}${path}`, {
      method,
      headers: {
        Accept: 'application/json',
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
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
}

export async function clientRequest<T>(
  path: string,
  opts: ClientRequest = {},
): Promise<{ data: T; meta?: PageMeta }> {
  let token = opts.auth ? getAccessToken() : null;
  if (opts.auth === 'required' && !token) {
    token = await refreshSession();
    if (!token) throw new ApiError(401, 'UNAUTHORIZED', 'Please sign in to continue.');
  }
  let res = await send(path, opts, token);
  if (res.status === 401 && token) {
    // The token expired between checks (sleeping laptop, long tab): one refresh, one retry.
    const fresh = await refreshSession();
    if (fresh && fresh !== token) res = await send(path, opts, fresh);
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
