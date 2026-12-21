import { networkError, unwrap } from './errors';
import type { PageMeta } from './types';

/**
 * Browser-side API access for interactive leaves (TanStack Query).
 * Never cached by the browser; the auth header and cart token are added in later phases.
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
