import 'server-only';

import { cache } from 'react';

import { serverGet } from './server';
import type { HomeDto, PublicMakeDto } from './types';

/** Everything for the home page in one request; null when the API is unreachable. */
export const getHome = cache(async (): Promise<HomeDto | null> => {
  try {
    return await serverGet<HomeDto>('/home', { revalidate: 300, tags: ['home'] });
  } catch {
    return null;
  }
});

/** Makes for the "Shop by car" finder; they change rarely. Empty when unreachable. */
export const getMakes = cache(async (): Promise<PublicMakeDto[]> => {
  try {
    return await serverGet<PublicMakeDto[]>('/vehicles/makes', {
      revalidate: 3600,
      tags: ['vehicles'],
    });
  } catch {
    return [];
  }
});
