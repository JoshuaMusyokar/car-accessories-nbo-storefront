/**
 * Where to go after signing in. Only a path on this site (no "//host", no backslashes, no
 * scheme), so a crafted link cannot send the shopper elsewhere; anything else goes to /account.
 */
export function safeNext(raw: string | null | undefined, fallback = '/account'): string {
  if (!raw || raw.length > 500) return fallback;
  if (!raw.startsWith('/') || raw.startsWith('//') || raw.includes('\\')) return fallback;
  if (/^\/api\//.test(raw)) return fallback;
  try {
    const u = new URL(raw, 'https://x.invalid');
    if (u.origin !== 'https://x.invalid') return fallback;
    return `${u.pathname}${u.search}${u.hash}`;
  } catch {
    return fallback;
  }
}

/** "/login?next=/p/mat%3Fx%3D1" */
export const loginHref = (next: string) => `/login?next=${encodeURIComponent(safeNext(next))}`;
