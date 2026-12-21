/**
 * Admin-entered links (banner buttons) are only followed when they are a site path ("/shop")
 * or an http(s) URL; anything else (javascript:, data:, "//host") is dropped.
 */
export function safeHref(
  link: string | null | undefined,
): { href: string; external: boolean } | null {
  if (!link) return null;
  const value = link.trim();
  if (value.startsWith('/') && !value.startsWith('//')) return { href: value, external: false };
  try {
    const url = new URL(value);
    if (url.protocol === 'https:' || url.protocol === 'http:')
      return { href: url.href, external: true };
  } catch {
    // not a URL
  }
  return null;
}
