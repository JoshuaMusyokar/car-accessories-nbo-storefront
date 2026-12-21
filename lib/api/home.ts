import 'server-only';

import { cache } from 'react';

import { serverGet } from './server';
import type { HomeDto } from './types';

/** Everything for the home page in one request; null when the API is unreachable. */
export const getHome = cache(async (): Promise<HomeDto | null> => {
  try {
    return await serverGet<HomeDto>('/home', { revalidate: 300, tags: ['home'] });
  } catch {
    return null;
  }
});
