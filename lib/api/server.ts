import 'server-only';

import { ApiError, networkError, unwrap } from './errors';
import type { PageMeta } from './types';

/**
 * Server-side API access for Server Components and route handlers.
 * Uses the internal address when one is set (same host or Docker network) and sends the
 * internal key, so page rendering is not counted against the public per-IP rate limit.
 */
// `||`, not `??`: an empty API_URL= (as in .env.example) must fall through too.
export const API_BASE = (
  process.env.API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  'http://localhost:4000/api/v1'
).replace(/\/+$/, '');
const BASE = API_BASE;

export interface ServerFetchOptions {
  /** ISR window in seconds. Defaults to 60. */
  revalidate?: number | false;
  /** Cache tags for on-demand revalidation (POST /api/revalidate). */
  tags?: string[];
}

async function request<T>(path: string, opts: ServerFetchOptions = {}) {
  let res: Response;
  try {
    res = await fetch(`${BASE}${path}`, {
      headers: {
        Accept: 'application/json',
        ...(process.env.INTERNAL_API_KEY ? { 'x-internal-key': process.env.INTERNAL_API_KEY } : {}),
      },
      next: { revalidate: opts.revalidate ?? 60, tags: opts.tags },
    });
  } catch {
    throw networkError();
  }
  return unwrap<T>(res);
}

export async function serverGet<T>(path: string, opts?: ServerFetchOptions): Promise<T> {
  return (await request<T>(path, opts)).data;
}

export async function serverGetPage<T>(
  path: string,
  opts?: ServerFetchOptions,
): Promise<{ data: T[]; meta: PageMeta }> {
  const { data, meta } = await request<T[]>(path, opts);
  return { data, meta: meta ?? { page: 1, limit: data.length, total: data.length, totalPages: 1 } };
}

/** Returns null instead of throwing on 404, for pages that call notFound(). */
export async function serverGetOrNull<T>(
  path: string,
  opts?: ServerFetchOptions,
): Promise<T | null> {
  try {
    return await serverGet<T>(path, opts);
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return null;
    throw err;
  }
}

/** For responses whose `data` is an object that sits next to `meta` (e.g. reviews with a summary). */
export async function serverGetWithMeta<T>(
  path: string,
  opts?: ServerFetchOptions,
): Promise<{ data: T; meta?: PageMeta }> {
  return request<T>(path, opts);
}
