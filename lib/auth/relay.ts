/**
 * Pure helpers for the same-origin sign-in relay (app/api/auth/[...path]/route.ts).
 * Kept free of Next imports so they are unit tested.
 */

/** The API's refresh cookie (backend AUTH.cookies.STOREFRONT.name). */
export const REFRESH_COOKIE = 'can_rt';
/** Re-issued here, so the browser only ever sends it to the relay. */
export const REFRESH_PATH = '/api/auth';
/**
 * Not a secret: "a refresh cookie probably exists". Lets the app skip the refresh call for
 * visitors who never signed in. Readable by scripts, holds only "1".
 */
export const SESSION_HINT_COOKIE = 'can_session';

/** What the relay forwards, and which of them may carry the Bearer token. */
export const RELAY_ROUTES = {
  login: { auth: false },
  register: { auth: false },
  refresh: { auth: false },
  logout: { auth: false },
  'logout-all': { auth: true },
} as const;
export type RelayRoute = keyof typeof RELAY_ROUTES;

export const isRelayRoute = (p: string): p is RelayRoute => Object.hasOwn(RELAY_ROUTES, p);

export interface RewrittenCookie {
  /** The refresh cookie, scoped to the relay path on this origin. */
  refresh: string;
  /** The script-readable hint with the same lifetime. */
  hint: string;
}

/**
 * Turns the API's `Set-Cookie: can_rt=…` into this site's cookies. Its Path, Domain, SameSite and
 * Secure are replaced; only the value and its lifetime (Expires / Max-Age) are kept.
 * Returns null for any other cookie.
 */
export function rewriteSetCookie(header: string, secure: boolean): RewrittenCookie | null {
  const [pair = '', ...attrs] = header.split(';').map((s) => s.trim());
  const eq = pair.indexOf('=');
  if (eq < 1 || pair.slice(0, eq) !== REFRESH_COOKIE) return null;
  const value = pair.slice(eq + 1);
  if (!/^[A-Za-z0-9._~%+/=-]*$/.test(value)) return null;
  const lifetime = attrs.filter((a) => /^(expires|max-age)=/i.test(a));
  const cleared = value === '' || lifetime.some((a) => /^max-age=0$/i.test(a) || /1970/.test(a));
  const tail = [...lifetime, 'SameSite=Lax', ...(secure ? ['Secure'] : [])];
  return {
    refresh: [`${REFRESH_COOKIE}=${value}`, `Path=${REFRESH_PATH}`, 'HttpOnly', ...tail].join('; '),
    hint: [`${SESSION_HINT_COOKIE}=${cleared ? '' : '1'}`, 'Path=/', ...tail].join('; '),
  };
}

/** Both cookies removed: used when the API answers without clearing them itself (e.g. 401). */
export function clearedCookies(secure: boolean): string[] {
  const tail = [
    'Expires=Thu, 01 Jan 1970 00:00:00 GMT',
    'SameSite=Lax',
    ...(secure ? ['Secure'] : []),
  ];
  return [
    [`${REFRESH_COOKIE}=`, `Path=${REFRESH_PATH}`, 'HttpOnly', ...tail].join('; '),
    [`${SESSION_HINT_COOKIE}=`, 'Path=/', ...tail].join('; '),
  ];
}

/** The refresh cookie's value from the browser's Cookie header, if well formed. */
export function readRefreshCookie(cookieHeader: string | null): string | null {
  if (!cookieHeader) return null;
  for (const part of cookieHeader.split(';')) {
    const [k, ...v] = part.trim().split('=');
    if (k === REFRESH_COOKIE) {
      const value = v.join('=');
      return /^[A-Za-z0-9._~%+/=-]{1,512}$/.test(value) ? value : null;
    }
  }
  return null;
}

/**
 * The shopper's IP as seen by the one reverse proxy in front of this app (Caddy, Nginx or the
 * host's edge). Proxies append to X-Forwarded-For, so the last entry is the one the proxy saw;
 * anything earlier could have been typed by the client. Same "one proxy" rule as the API.
 */
export function clientIpFrom(forwardedFor: string | null, realIp: string | null): string | null {
  const last = forwardedFor?.split(',').at(-1)?.trim();
  const ip = last || realIp?.trim() || '';
  // A light shape check; the API validates it strictly (and only trusts it with the key).
  return /^[0-9a-fA-F:.]{2,45}$/.test(ip) ? ip : null;
}

/**
 * CSRF guard for cookie-carrying calls: browsers send Origin on every POST, and it must be this
 * site. A missing Origin (old browsers on same-origin requests) is allowed: SameSite=Lax already
 * keeps the cookie off cross-site POSTs.
 */
export function isAllowedOrigin(origin: string | null, allowed: string[]): boolean {
  return origin === null || allowed.includes(origin);
}
