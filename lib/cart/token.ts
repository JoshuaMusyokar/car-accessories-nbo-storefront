/**
 * The guest cart token (the only credential-like value kept in localStorage, by design: it only
 * identifies an anonymous cart, and the backend stores just its hash). Signed-in shoppers get a
 * null token back and the stored one is dropped.
 */
const KEY = 'can_cart_token';
/** Same shape the backend accepts (cart.service.ts); anything else is ignored. */
const TOKEN = /^[A-Za-z0-9_-]{43}$/;

export function readCartToken(): string | null {
  try {
    const t = window.localStorage.getItem(KEY);
    return t && TOKEN.test(t) ? t : null;
  } catch {
    return null;
  }
}

/** Stores the token from a cart response; null removes it. */
export function writeCartToken(token: string | null): void {
  try {
    if (token && TOKEN.test(token)) window.localStorage.setItem(KEY, token);
    else window.localStorage.removeItem(KEY);
  } catch {
    // Storage unavailable: the cart lasts for this page view only.
  }
}

export const isCartToken = (t: string | null | undefined): t is string => !!t && TOKEN.test(t);
