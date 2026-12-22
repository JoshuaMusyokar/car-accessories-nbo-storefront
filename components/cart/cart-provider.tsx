'use client';
// Client component: the visitor's cart lives in the browser (guest token or customer session) and
// changes with every action, so the cart, the badge, the drawer and the "added" notice are shared
// through context. Every change answers with the whole cart, which replaces what is shown: totals,
// discounts and stock problems always come from the API.

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';

import { useSession } from '@/components/auth/use-session';
import * as api from '@/lib/api/cart';
import { errorMessage } from '@/lib/api/errors';
import type { CartDto } from '@/lib/api/types';
import { readCartToken } from '@/lib/cart/token';

export type CartStatus = 'idle' | 'loading' | 'ready' | 'error';

/** What was just added, for the drawer (desktop) or the notice (phones). */
export interface AddedNotice {
  id: number;
  name: string;
  quantity: number;
}

interface CartState {
  cart: CartDto | null;
  status: CartStatus;
  error: string | null;
  /** Units in the cart for the badge; 0 until known. */
  count: number;
  reload: () => void;
  /**
   * `feedback.name` opens the drawer (desktop) or shows the notice (phones); `notice: false` skips
   * the phone notice for callers that confirm inline.
   */
  add: (
    productId: string,
    quantity: number,
    feedback?: { name: string; notice?: boolean },
  ) => Promise<CartDto>;
  setQuantity: (productId: string, quantity: number) => Promise<CartDto>;
  remove: (productId: string) => Promise<CartDto>;
  applyCoupon: (code: string) => Promise<CartDto>;
  removeCoupon: () => Promise<CartDto>;
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  notice: AddedNotice | null;
  dismissNotice: () => void;
}

const CartContext = createContext<CartState | null>(null);

/** Desktop and tablet get the drawer after an add; phones get a small notice instead. */
const wantsDrawer = () => window.matchMedia('(min-width: 768px)').matches;

export function CartProvider({ children }: { children: ReactNode }) {
  const session = useSession();
  const [cart, setCart] = useState<CartDto | null>(null);
  const [status, setStatus] = useState<CartStatus>('idle');
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [notice, setNotice] = useState<AddedNotice | null>(null);
  const noticeId = useRef(0);

  // Load the cart once we know who is shopping: a returning guest (token) or a signed-in
  // customer (their cart, with any guest cart merged in). Visitors with neither make no request
  // and simply have an empty cart. Signing out empties it: the customer's cart is not the guest's.
  useEffect(() => {
    if (session.status === 'unknown') return;
    if (session.status === 'signed-out' && !readCartToken()) {
      setCart(null);
      setStatus('ready');
      return;
    }
    let alive = true;
    setStatus('loading');
    api
      .fetchCart()
      .then((c) => {
        if (!alive) return;
        setCart(c);
        setStatus('ready');
        setError(null);
      })
      .catch((err: unknown) => {
        if (!alive) return;
        setStatus('error');
        setError(errorMessage(err));
      });
    return () => {
      alive = false;
    };
  }, [session.status, attempt]);

  const apply = useCallback(async (call: Promise<CartDto>) => {
    const next = await call;
    setCart(next);
    setStatus('ready');
    setError(null);
    return next;
  }, []);

  const add = useCallback(
    async (productId: string, quantity: number, feedback?: { name: string; notice?: boolean }) => {
      const next = await apply(api.addToCart(productId, quantity));
      if (feedback) {
        if (wantsDrawer()) setDrawerOpen(true);
        else if (feedback.notice !== false)
          setNotice({ id: ++noticeId.current, name: feedback.name, quantity });
      }
      return next;
    },
    [apply],
  );

  const value = useMemo<CartState>(
    () => ({
      cart,
      status,
      error,
      count: cart?.itemCount ?? 0,
      reload: () => setAttempt((n) => n + 1),
      add,
      setQuantity: (id, q) => apply(api.setQuantity(id, q)),
      remove: (id) => apply(api.removeItem(id)),
      applyCoupon: (code) => apply(api.applyCoupon(code)),
      removeCoupon: () => apply(api.removeCoupon()),
      drawerOpen,
      setDrawerOpen,
      notice,
      dismissNotice: () => setNotice(null),
    }),
    [cart, status, error, add, apply, drawerOpen, notice],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartState {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside <CartProvider>');
  return ctx;
}
