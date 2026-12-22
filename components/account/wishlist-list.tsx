'use client';
// Client component: the shopper's saved products, loaded with their session.

import { Heart, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';

import { ProductCard, ProductCardSkeleton } from '@/components/product/product-card';
import { Button, buttonClasses } from '@/components/ui/button';
import { useWishlist } from '@/components/wishlist/wishlist-provider';
import { fetchWishlist } from '@/lib/api/account';
import { errorMessage } from '@/lib/api/errors';
import type { WishlistItemDto } from '@/lib/api/types';
import { plural } from '@/lib/format';

type State =
  | { kind: 'loading' }
  | { kind: 'error'; message: string }
  | { kind: 'ready'; items: WishlistItemDto[] };

export function WishlistList() {
  const [state, setState] = useState<State>({ kind: 'loading' });
  const [removing, setRemoving] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const { toggle } = useWishlist();

  const load = useCallback(() => {
    setState({ kind: 'loading' });
    fetchWishlist()
      .then((items) => setState({ kind: 'ready', items }))
      .catch((err: unknown) => setState({ kind: 'error', message: errorMessage(err) }));
  }, []);
  useEffect(load, [load]);

  const remove = async (item: WishlistItemDto) => {
    setRemoving(item.product.id);
    setNotice(null);
    try {
      await toggle(item.product.id);
      setState((s) =>
        s.kind === 'ready'
          ? { kind: 'ready', items: s.items.filter((i) => i.product.id !== item.product.id) }
          : s,
      );
      setNotice(`Removed ${item.product.name}`);
    } catch (err) {
      setNotice(errorMessage(err));
    } finally {
      setRemoving(null);
    }
  };

  return (
    <div>
      <div className="mb-4 flex items-baseline justify-between gap-3">
        <h1 className="text-3xl">Wishlist</h1>
        {state.kind === 'ready' && state.items.length > 0 && (
          <p className="text-sm text-ink-2">{plural(state.items.length, 'item')}</p>
        )}
      </div>
      <p aria-live="polite" className="sr-only">
        {notice}
      </p>

      {state.kind === 'loading' && (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 xl:grid-cols-4">
          <span role="status" className="sr-only">
            Loading your wishlist…
          </span>
          {Array.from({ length: 4 }, (_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      )}

      {state.kind === 'error' && (
        <div role="alert" className="rounded-card border border-line bg-surface p-5">
          <p className="text-ink">{state.message}</p>
          <Button variant="secondary" className="mt-3" onClick={load}>
            Try again
          </Button>
        </div>
      )}

      {state.kind === 'ready' && state.items.length === 0 && (
        <div className="rounded-card border border-line bg-surface p-6 text-center">
          <Heart aria-hidden className="mx-auto size-8 text-ink-3" />
          <p className="mt-2 font-semibold text-ink">Nothing saved yet</p>
          <p className="mt-1 text-sm text-ink-2">
            Tap “Save for later” on any product to keep it here.
          </p>
          <Link href="/shop" className={buttonClasses({ className: 'mt-4' })}>
            Browse accessories
          </Link>
        </div>
      )}

      {state.kind === 'ready' && state.items.length > 0 && (
        <section aria-labelledby="saved-products">
          <h2 id="saved-products" className="sr-only">
            Saved products
          </h2>
          <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 xl:grid-cols-4">
            {state.items.map((item) => (
              <li key={item.product.id} className="flex flex-col gap-2">
                <ProductCard product={item.product} heart={false} />
                <Button
                  variant="ghost"
                  loading={removing === item.product.id}
                  onClick={() => void remove(item)}
                  className="self-start"
                >
                  <Trash2 aria-hidden className="size-4" />
                  Remove<span className="sr-only">: {item.product.name}</span>
                </Button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
