import { NextResponse, type NextRequest } from 'next/server';

import { API_BASE } from '@/lib/api/server';
import {
  REFRESH_COOKIE,
  RELAY_ROUTES,
  clearedCookies,
  clientIpFrom,
  isAllowedOrigin,
  isRelayRoute,
  readRefreshCookie,
  rewriteSetCookie,
} from '@/lib/auth/relay';
import { SITE_URL } from '@/lib/site';

/**
 * Same-origin relay for the cookie-based auth calls (login, register, refresh, logout,
 * logout-all). The refresh cookie is then first-party to the shop, whatever domain the API is
 * on, so browsers that block third-party cookies still keep shoppers signed in.
 *
 * Only POST, only these five paths, only a small JSON body. Of the browser's headers only the
 * refresh cookie (and, for logout-all, the Bearer token) are passed on; the shopper's IP goes as
 * x-client-ip with the internal key, so the API's rate limits stay per shopper.
 */
export const dynamic = 'force-dynamic';

const MAX_BODY = 16 * 1024;
/** Secure cookies whenever the shop is served over HTTPS (always in production). */
const secure = SITE_URL.startsWith('https://');

function error(status: number, code: string, message: string) {
  return NextResponse.json(
    { success: false, error: { code, message } },
    { status, headers: { 'Cache-Control': 'no-store' } },
  );
}

export async function POST(req: NextRequest, ctx: { params: Promise<{ path: string[] }> }) {
  const { path } = await ctx.params;
  const route = path.join('/');
  if (path.length !== 1 || !isRelayRoute(route)) return error(404, 'NOT_FOUND', 'Not found');

  const allowed = [new URL(SITE_URL).origin, req.nextUrl.origin];
  if (!isAllowedOrigin(req.headers.get('origin'), allowed))
    return error(403, 'FORBIDDEN', 'This request did not come from the store website.');

  const raw = await req.text();
  if (raw.length > MAX_BODY) return error(413, 'PAYLOAD_TOO_LARGE', 'Request too large');
  if (raw && !(req.headers.get('content-type') ?? '').includes('application/json'))
    return error(415, 'VALIDATION_ERROR', 'Send JSON');

  const headers: Record<string, string> = { Accept: 'application/json' };
  if (raw) headers['Content-Type'] = 'application/json';
  const internalKey = process.env.INTERNAL_API_KEY;
  if (internalKey) {
    headers['x-internal-key'] = internalKey;
    const ip = clientIpFrom(req.headers.get('x-forwarded-for'), req.headers.get('x-real-ip'));
    if (ip) headers['x-client-ip'] = ip;
  }
  const refresh = readRefreshCookie(req.headers.get('cookie'));
  if (refresh) headers.Cookie = `${REFRESH_COOKIE}=${refresh}`;
  const auth = req.headers.get('authorization');
  if (RELAY_ROUTES[route].auth && auth?.startsWith('Bearer ')) headers.Authorization = auth;

  let upstream: Response;
  try {
    upstream = await fetch(`${API_BASE}/auth/${route}`, {
      method: 'POST',
      headers,
      body: raw || undefined,
      cache: 'no-store',
      redirect: 'manual',
    });
  } catch {
    return error(502, 'NETWORK_ERROR', 'The shop is not reachable right now. Try again.');
  }

  const res = new NextResponse(await upstream.text(), {
    status: upstream.status,
    headers: {
      'Content-Type': upstream.headers.get('content-type') ?? 'application/json',
      'Cache-Control': 'no-store',
    },
  });
  for (const header of ['retry-after', 'ratelimit', 'ratelimit-policy', 'x-request-id']) {
    const v = upstream.headers.get(header);
    if (v) res.headers.set(header, v);
  }

  let rewrote = false;
  for (const c of upstream.headers.getSetCookie()) {
    const out = rewriteSetCookie(c, secure);
    if (!out) continue;
    res.headers.append('Set-Cookie', out.refresh);
    res.headers.append('Set-Cookie', out.hint);
    rewrote = true;
  }
  // A refused refresh means the cookie is no good: drop it (and the hint) here too.
  if (!rewrote && route === 'refresh' && upstream.status === 401)
    for (const c of clearedCookies(secure)) res.headers.append('Set-Cookie', c);
  return res;
}
