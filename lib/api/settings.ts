import 'server-only';

import { cache } from 'react';

import { serverGet } from './server';
import type { PublicCategoryNode, PublicSettingsDto } from './types';

/** Fallback when the API is unreachable (build without an API, outage): the shell still renders. */
export const FALLBACK_SETTINGS: PublicSettingsDto = {
  storeName: 'Car Accessories NBO',
  tagline: null,
  logo: null,
  phone: null,
  altPhone: null,
  whatsappNumber: null,
  email: null,
  address: null,
  city: null,
  mapUrl: null,
  openingHours: [],
  socialLinks: {},
  currency: 'KES',
  paymentInstructions: null,
  allowGuestCheckout: true,
  pickupEnabled: false,
  pickupAddress: null,
  freeDeliveryThreshold: null,
  highlights: [],
  metaTitle: null,
  metaDescription: null,
};

/** Store settings, cached 10 minutes and shared across a render (React cache). */
export const getSettings = cache(async (): Promise<PublicSettingsDto> => {
  try {
    return await serverGet<PublicSettingsDto>('/settings/public', {
      revalidate: 600,
      tags: ['settings'],
    });
  } catch {
    return FALLBACK_SETTINGS;
  }
});

/** The category tree; null when the API is unreachable (callers show an error or fall back to none). */
export const getCategoryTree = cache(async (): Promise<PublicCategoryNode[] | null> => {
  try {
    return await serverGet<PublicCategoryNode[]>('/categories', {
      revalidate: 300,
      tags: ['categories'],
    });
  } catch {
    return null;
  }
});
