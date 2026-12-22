import { describe, expect, it } from 'vitest';

import {
  clearedCookies,
  clientIpFrom,
  isAllowedOrigin,
  isRelayRoute,
  readRefreshCookie,
  rewriteSetCookie,
} from '@/lib/auth/relay';

describe('sign-in relay', () => {
  it('rewrites the API refresh cookie onto the relay path, keeping only its lifetime', () => {
    const r = rewriteSetCookie(
      'can_rt=abc.DEF-123; Path=/api/v1/auth; Domain=api.example.com; Expires=Wed, 30 Dec 2026 10:00:00 GMT; HttpOnly; SameSite=None; Secure',
      true,
    )!;
    expect(r.refresh).toBe(
      'can_rt=abc.DEF-123; Path=/api/auth; HttpOnly; Expires=Wed, 30 Dec 2026 10:00:00 GMT; SameSite=Lax; Secure',
    );
    expect(r.refresh).not.toMatch(/Domain|api\/v1/);
    expect(r.hint).toBe(
      'can_session=1; Path=/; Expires=Wed, 30 Dec 2026 10:00:00 GMT; SameSite=Lax; Secure',
    );
    expect(r.hint).not.toMatch(/HttpOnly/);
  });

  it('turns a cleared API cookie into cleared cookies here', () => {
    const r = rewriteSetCookie(
      'can_rt=; Path=/api/v1/auth; Expires=Thu, 01 Jan 1970 00:00:00 GMT',
      false,
    )!;
    expect(r.refresh.startsWith('can_rt=;')).toBe(true);
    expect(r.hint.startsWith('can_session=;')).toBe(true);
    expect(r.refresh).not.toMatch(/Secure/);
  });

  it('ignores other cookies and odd values', () => {
    expect(rewriteSetCookie('other=1; Path=/', true)).toBeNull();
    expect(rewriteSetCookie('can_rt=a b; Path=/', true)).toBeNull();
    expect(clearedCookies(true).every((c) => c.includes('1970'))).toBe(true);
  });

  it('reads only a well-formed refresh cookie', () => {
    expect(readRefreshCookie('a=1; can_rt=tok.en_1; b=2')).toBe('tok.en_1');
    expect(readRefreshCookie('can_rt=bad value')).toBeNull();
    expect(readRefreshCookie(null)).toBeNull();
  });

  it('takes the client IP the proxy saw (last X-Forwarded-For entry)', () => {
    expect(clientIpFrom('6.6.6.6, 41.90.1.2', null)).toBe('41.90.1.2');
    expect(clientIpFrom(null, '2c0f:fe38::1')).toBe('2c0f:fe38::1');
    expect(clientIpFrom('<script>', null)).toBeNull();
    expect(clientIpFrom(null, null)).toBeNull();
  });

  it('allows only known routes and same-site origins', () => {
    expect(isRelayRoute('login')).toBe(true);
    expect(isRelayRoute('me')).toBe(false);
    expect(isRelayRoute('__proto__')).toBe(false);
    expect(isAllowedOrigin('https://shop.example', ['https://shop.example'])).toBe(true);
    expect(isAllowedOrigin('https://evil.example', ['https://shop.example'])).toBe(false);
    expect(isAllowedOrigin(null, ['https://shop.example'])).toBe(true);
  });
});
