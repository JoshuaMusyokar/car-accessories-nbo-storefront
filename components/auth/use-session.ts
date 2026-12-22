'use client';

import { useEffect, useSyncExternalStore } from 'react';

import {
  getSession,
  restoreSession,
  subscribeSession,
  type SessionState,
} from '@/lib/auth/session';

const SERVER: SessionState = { status: 'unknown' };

/** The shopper's session. "unknown" on the server and until the page-load check finishes. */
export function useSession(): SessionState {
  return useSyncExternalStore(subscribeSession, getSession, () => SERVER);
}

/** Mounted once in the root layout: restores the session from the refresh cookie. */
export function SessionRestorer() {
  useEffect(() => restoreSession(), []);
  return null;
}
