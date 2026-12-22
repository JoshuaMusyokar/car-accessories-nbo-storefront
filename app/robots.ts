import type { MetadataRoute } from 'next';

import { SITE_URL } from '@/lib/site';

/**
 * Shop pages are open to search engines; personal and transactional pages are not (they are also
 * marked noindex). A staging site sets NEXT_PUBLIC_NOINDEX=1 to keep everything out of search.
 */
export default function robots(): MetadataRoute.Robots {
  if (process.env.NEXT_PUBLIC_NOINDEX === '1') {
    return { rules: { userAgent: '*', disallow: '/' } };
  }
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: [
        '/api/',
        '/account',
        '/cart',
        '/checkout',
        '/order-received',
        '/track-order',
        '/login',
        '/register',
        '/forgot-password',
        '/reset-password',
        '/verify-email',
      ],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
