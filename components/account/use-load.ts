'use client';
// Client hook: account data is per-shopper and needs the in-memory session, so it loads in the
// browser. One shape for loading, error-with-retry and ready across the account pages.

import { useCallback, useEffect, useState, type DependencyList } from 'react';

import { errorMessage } from '@/lib/api/errors';

export type Loaded<T> =
  | { status: 'loading' }
  | { status: 'error'; message: string; error: unknown }
  | { status: 'ready'; data: T };

export function useLoad<T>(load: (signal: AbortSignal) => Promise<T>, deps: DependencyList) {
  const [state, setState] = useState<Loaded<T>>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const ctrl = new AbortController();
    setState({ status: 'loading' });
    load(ctrl.signal)
      .then((data) => setState({ status: 'ready', data }))
      .catch((error: unknown) => {
        if (!ctrl.signal.aborted)
          setState({ status: 'error', message: errorMessage(error), error });
      });
    return () => ctrl.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `deps` names what `load` reads
  }, [...deps, attempt]);

  const reload = useCallback(() => setAttempt((n) => n + 1), []);
  /** Replace the data with what a change returned, without a reload. */
  const setData = useCallback(
    (update: (data: T) => T) =>
      setState((s) => (s.status === 'ready' ? { status: 'ready', data: update(s.data) } : s)),
    [],
  );
  return { state, reload, setData };
}
