import type { MetadataRoute } from 'next';

import { getSettings } from '@/lib/api/settings';

/** Home-screen label: whole words, at most 15 characters ("Car Accessories NBO" → "Car Accessories"). */
function shortName(name: string): string {
  const words = name.split(/\s+/);
  while (words.length > 1 && words.join(' ').length > 15) words.pop();
  return words.join(' ');
}

/** Lets phones add the shop to the home screen with its name, colours and icon. */
export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const s = await getSettings();
  return {
    name: s.storeName,
    short_name: shortName(s.storeName),
    description: s.metaDescription ?? s.tagline ?? undefined,
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#f6f6f4',
    theme_color: '#0e0f11',
    icons: [
      { src: '/icon.svg', type: 'image/svg+xml', sizes: 'any' },
      { src: '/icons/icon-192.png', type: 'image/png', sizes: '192x192' },
      { src: '/icons/icon-512.png', type: 'image/png', sizes: '512x512' },
      { src: '/icons/maskable-512.png', type: 'image/png', sizes: '512x512', purpose: 'maskable' },
    ],
  };
}
