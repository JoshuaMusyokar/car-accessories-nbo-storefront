'use client';
// Client component: which products the signed-in shopper has saved, for every heart on the page.
// One small request (ids only) after sign-in; each toggle answers with the new list.

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';

import { useSession } from '@/components/auth/use-session';
import { fetchWishlistIds, removeFromWishlist, saveToWishlist } from '@/lib/api/account';

interface WishlistState {
  /** Null until known (signed out, or still loading). */
  ids: ReadonlySet<string> | null;
  /** Saves or removes; resolves with whether it is now saved. Throws ApiError on failure. */
  toggle: (productId: string) => Promise<boolean>;
}

const WishlistContext = createContext<WishlistState | null>(null);

export function WishlistProvider({ children }: { children: ReactNode }) {
  const session = useSession();
  const [ids, setIds] = useState<ReadonlySet<string> | null>(null);
  const signedIn = session.status === 'signed-in';

  useEffect(() => {
    if (!signedIn) {
      setIds(null);
      return;
    }
    let alive = true;
    fetchWishlistIds()
      .then((list) => alive && setIds(new Set(list)))
      .catch(() => alive && setIds(new Set()));
    return () => {
      alive = false;
    };
  }, [signedIn]);

  const toggle = useCallback(
    async (productId: string) => {
      const saved = ids?.has(productId) ?? false;
      const next = saved ? await removeFromWishlist(productId) : await saveToWishlist(productId);
      setIds(new Set(next));
      return next.includes(productId);
    },
    [ids],
  );

  return <WishlistContext.Provider value={{ ids, toggle }}>{children}</WishlistContext.Provider>;
}

export function useWishlist(): WishlistState {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used inside <WishlistProvider>');
  return ctx;
}
