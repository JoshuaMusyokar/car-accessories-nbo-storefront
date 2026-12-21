'use client';

import { useEffect, useState } from 'react';

import { clientGet } from '@/lib/api/client';
import { errorMessage } from '@/lib/api/errors';
import type { PublicModelDto } from '@/lib/api/types';

export type ModelsState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; models: PublicModelDto[] };

/** Models of the chosen make, loaded on demand; `retry` re-runs a failed load. */
export function useModels(make: string | undefined): { state: ModelsState; retry: () => void } {
  const [state, setState] = useState<ModelsState>({ status: 'idle' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!make) {
      setState({ status: 'idle' });
      return;
    }
    const ctrl = new AbortController();
    setState({ status: 'loading' });
    clientGet<PublicModelDto[]>(`/vehicles/makes/${encodeURIComponent(make)}/models`, ctrl.signal)
      .then((models) => setState({ status: 'ready', models }))
      .catch((err: unknown) => {
        if ((err as Error).name !== 'AbortError')
          setState({ status: 'error', message: errorMessage(err) });
      });
    return () => ctrl.abort();
  }, [make, attempt]);

  return { state, retry: () => setAttempt((n) => n + 1) };
}
