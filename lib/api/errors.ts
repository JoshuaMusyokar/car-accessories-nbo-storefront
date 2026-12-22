import type { ErrorCode, ErrorDetail, PageMeta } from './types';

/** Every failed API call surfaces as this, whether the server answered or not. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: ErrorCode,
    message: string,
    readonly details: ErrorDetail[] = [],
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export const isNotFound = (err: unknown): boolean => err instanceof ApiError && err.status === 404;

/** A message that is safe and useful to show a shopper. */
export function errorMessage(err: unknown): string {
  if (err instanceof ApiError) {
    if (err.code === 'RATE_LIMITED')
      return 'Too many requests. Please wait a minute and try again.';
    if (err.status >= 500 || err.code === 'BAD_RESPONSE')
      return 'Something went wrong on our side. Please try again.';
    return err.message;
  }
  return 'Something went wrong. Please try again.';
}

export type Query = Record<string, string | number | boolean | null | undefined>;

/** Appends defined, non-empty values; `false` is dropped so flags read naturally. */
export function withQuery(path: string, query?: Query): string {
  if (!query) return path;
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(query)) {
    if (v !== undefined && v !== null && v !== '' && v !== false) params.set(k, String(v));
  }
  const qs = params.toString();
  return qs ? `${path}?${qs}` : path;
}

interface Envelope<T> {
  success?: boolean;
  data?: T;
  meta?: PageMeta;
  error?: { code: ErrorCode; message: string; details?: ErrorDetail[] };
}

/** Unwraps `{ success, data, meta }` or throws the backend's error as an ApiError. */
export async function unwrap<T>(res: Response): Promise<{ data: T; meta?: PageMeta }> {
  // 204 No Content (deletes): success with nothing to unwrap.
  if (res.status === 204) return { data: undefined as T };
  let json: Envelope<T>;
  try {
    json = (await res.json()) as Envelope<T>;
  } catch {
    throw new ApiError(res.status, 'BAD_RESPONSE', 'Unexpected response from the server');
  }
  if (!res.ok || !json.success) {
    const e = json.error;
    throw new ApiError(
      res.status,
      e?.code ?? 'INTERNAL_ERROR',
      e?.message ?? 'Something went wrong',
      e?.details ?? [],
    );
  }
  return { data: json.data as T, meta: json.meta };
}

export const networkError = () =>
  new ApiError(
    0,
    'NETWORK_ERROR',
    'Could not reach the shop. Check your connection and try again.',
  );
