import { describe, expect, it } from 'vitest';

import { loginHref, safeNext } from '@/lib/auth/next-path';

describe('safeNext', () => {
  it('keeps paths on this site', () => {
    expect(safeNext('/p/mat?x=1#reviews')).toBe('/p/mat?x=1#reviews');
    expect(safeNext('/account/wishlist')).toBe('/account/wishlist');
  });
  it('refuses anything that could leave the site', () => {
    for (const bad of [
      'https://evil.example',
      '//evil.example',
      '/\\evil.example',
      'javascript:alert(1)',
      'p/mat',
      '/api/auth/logout',
      '',
      null,
    ])
      expect(safeNext(bad)).toBe('/account');
  });
  it('builds the login link', () => {
    expect(loginHref('/p/mat?x=1')).toBe('/login?next=%2Fp%2Fmat%3Fx%3D1');
  });
});
