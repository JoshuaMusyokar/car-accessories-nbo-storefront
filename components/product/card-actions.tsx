'use client';
// Client component: "Add" and the wishlist heart on a product card. Both sit above the card's
// stretched link (relative z-10), so they are separate tab stops and taps.

import { Check, Heart, Plus } from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';

import { useSession } from '@/components/auth/use-session';
import { useCart } from '@/components/cart/cart-provider';
import { useWishlist } from '@/components/wishlist/wishlist-provider';
import { errorMessage } from '@/lib/api/errors';
import type { ProductCardDto } from '@/lib/api/types';
import { loginHref } from '@/lib/auth/next-path';
import { cn } from '@/lib/cn';

export function CardHeart({ product }: { product: Pick<ProductCardDto, 'id' | 'name'> }) {
  const session = useSession();
  const { ids, toggle } = useWishlist();
  const router = useRouter();
  const pathname = usePathname();
  const [busy, setBusy] = useState(false);
  const saved = ids?.has(product.id) ?? false;
  const signedIn = session.status === 'signed-in';

  const onClick = async () => {
    if (!signedIn) {
      router.push(loginHref(pathname));
      return;
    }
    setBusy(true);
    try {
      await toggle(product.id);
    } catch {
      // The heart simply stays as it was; the product page shows errors in full.
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={busy || (signedIn && ids === null)}
      aria-pressed={signedIn ? saved : undefined}
      className="absolute top-1 right-1 z-10 inline-flex size-11 items-center justify-center rounded-full text-ink hover:text-sale disabled:opacity-60"
    >
      <span className="inline-flex size-8 items-center justify-center rounded-full bg-surface/90 shadow-sm">
        <Heart aria-hidden className={cn('size-4', saved && 'fill-sale text-sale')} />
      </span>
      <span className="sr-only">
        {signedIn ? 'Save' : 'Sign in to save'} {product.name}
      </span>
    </button>
  );
}

export function CardAdd({
  product,
}: {
  product: Pick<ProductCardDto, 'id' | 'name' | 'stockStatus'>;
}) {
  const { add } = useCart();
  const [state, setState] = useState<'idle' | 'busy' | 'added' | { error: string }>('idle');
  if (product.stockStatus === 'OUT_OF_STOCK') return null;

  const onClick = async () => {
    setState('busy');
    try {
      await add(product.id, 1, { name: product.name });
      setState('added');
      setTimeout(() => setState('idle'), 2000);
    } catch (err) {
      setState({ error: errorMessage(err) });
    }
  };

  return (
    <div className="relative z-10 mt-2">
      <button
        type="button"
        onClick={onClick}
        disabled={state === 'busy'}
        aria-busy={state === 'busy'}
        className="inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-btn border border-ink bg-surface px-3 text-sm font-semibold text-ink hover:bg-surface-2 disabled:opacity-60"
      >
        {state === 'added' ? (
          <Check aria-hidden className="size-4 text-success" />
        ) : (
          <Plus aria-hidden className="size-4" />
        )}
        {state === 'added' ? 'Added' : 'Add to cart'}
        <span className="sr-only">: {product.name}</span>
      </button>
      {typeof state === 'object' && (
        <p role="alert" className="mt-1 text-xs text-sale">
          {state.error}
        </p>
      )}
    </div>
  );
}
