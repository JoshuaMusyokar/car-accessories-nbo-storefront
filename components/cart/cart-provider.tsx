'use client';
// Client component: the visitor's cart lives in the browser (guest token) and changes with every
// add, so the badge count and the latest cart are shared through context.

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';

import { addToCart as apiAdd, fetchCart } from '@/lib/api/cart';
import type { CartDto } from '@/lib/api/types';
import { readCartToken } from '@/lib/cart/token';

interface CartState {
  cart: CartDto | null;
  /** Units in the cart for the badge; 0 until known. */
  count: number;
  add: (productId: string, quantity: number) => Promise<CartDto>;
}

const CartContext = createContext<CartState | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartDto | null>(null);

  // Restore the badge for returning guests. Visitors without a cart make no request.
  useEffect(() => {
    if (!readCartToken()) return;
    let alive = true;
    fetchCart()
      .then((c) => alive && setCart(c))
      .catch(() => {
        // The badge simply stays empty; the cart page (Phase 6) shows errors with a retry.
      });
    return () => {
      alive = false;
    };
  }, []);

  const add = useCallback(async (productId: string, quantity: number) => {
    const next = await apiAdd(productId, quantity);
    setCart(next);
    return next;
  }, []);

  return (
    <CartContext.Provider value={{ cart, count: cart?.itemCount ?? 0, add }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartState {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside <CartProvider>');
  return ctx;
}
