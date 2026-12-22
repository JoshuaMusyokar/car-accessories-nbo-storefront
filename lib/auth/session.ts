/**
 * The signed-in shopper, in this browser tab's memory only. The access token never touches
 * storage; the refresh token is an httpOnly cookie that only the same-origin relay
 * (/api/auth/*) receives. A page load restores the session with one refresh call, made only when
 * the relay's "can_session" hint cookie says there is a session to restore.
 */
import { ApiError, networkError, unwrap } from '../api/errors';
import type { AccountDto, SessionResponse } from '../api/types';
import { SESSION_HINT_COOKIE } from './relay';

export type SessionState =
  { status: 'unknown' } | { status: 'signed-out' } | { status: 'signed-in'; user: AccountDto };

let state: SessionState = { status: 'unknown' };
let accessToken: string | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;
let inflight: Promise<string | null> | null = null;
const listeners = new Set<() => void>();
/** Tells other tabs about sign-in and sign-out (no tokens are sent). */
const channel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('can-auth') : null;

function set(next: SessionState) {
  state = next;
  for (const l of listeners) l();
}

export const getSession = (): SessionState => state;
export const getAccessToken = (): string | null => accessToken;

export function subscribeSession(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function hasHint(): boolean {
  try {
    return document.cookie.split(';').some((c) => c.trim() === `${SESSION_HINT_COOKIE}=1`);
  } catch {
    return false;
  }
}

function start(s: SessionResponse) {
  accessToken = s.accessToken;
  clearTimeout(timer);
  // Refresh a minute before the token expires (never sooner than 10 s).
  timer = setTimeout(() => void refreshSession(), Math.max(10, s.expiresIn - 60) * 1000);
  set({ status: 'signed-in', user: s.user });
}

function end() {
  accessToken = null;
  clearTimeout(timer);
  set({ status: 'signed-out' });
}

/** POST to the same-origin relay. */
export async function relayPost<T>(route: string, body?: unknown, bearer?: string): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`/api/auth/${route}`, {
      method: 'POST',
      credentials: 'same-origin',
      headers: {
        Accept: 'application/json',
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(bearer ? { Authorization: `Bearer ${bearer}` } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      cache: 'no-store',
    });
  } catch {
    throw networkError();
  }
  return (await unwrap<T>(res)).data;
}

/**
 * Gets a fresh access token from the refresh cookie. Concurrent callers share one request, so
 * a burst of 401s never rotates the cookie twice. Resolves null when signed out.
 */
export function refreshSession(): Promise<string | null> {
  inflight ??= relayPost<SessionResponse>('refresh')
    .then((s) => {
      start(s);
      return s.accessToken;
    })
    .catch((err: unknown) => {
      // Offline or the shop is down: keep what we have and try again later.
      if (err instanceof ApiError && err.code === 'NETWORK_ERROR') {
        if (state.status === 'unknown') set({ status: 'signed-out' });
        return accessToken;
      }
      end();
      return null;
    })
    .finally(() => {
      inflight = null;
    });
  return inflight;
}

/** Called once by the session provider on page load. */
export function restoreSession(): void {
  if (state.status !== 'unknown') return;
  if (hasHint()) void refreshSession();
  else set({ status: 'signed-out' });
}

/** After login or register. */
export function signedIn(s: SessionResponse): void {
  start(s);
  channel?.postMessage('signed-in');
}

/** Keeps the shown account in step after profile changes or email verification. */
export function updateUser(user: AccountDto): void {
  if (state.status === 'signed-in') set({ status: 'signed-in', user });
}

export async function signOut(everywhere = false): Promise<void> {
  try {
    await relayPost(everywhere ? 'logout-all' : 'logout', undefined, accessToken ?? undefined);
  } catch {
    // Signed out here regardless; the cookie expires on its own.
  }
  end();
  channel?.postMessage('signed-out');
}

channel?.addEventListener('message', (e: MessageEvent) => {
  if (e.data === 'signed-out') end();
  else if (e.data === 'signed-in' && state.status !== 'signed-in') void refreshSession();
});
