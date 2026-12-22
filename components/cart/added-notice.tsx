'use client';
// Client component: on phones, a short notice after "Add to cart" (the drawer is for wider
// screens). It sits above the bottom tabs and disappears after a few seconds.

import { Check, X } from 'lucide-react';
import Link from 'next/link';
import { useEffect } from 'react';

import { useCart } from './cart-provider';

const SHOW_MS = 6000;

export function AddedNotice() {
  const { notice, dismissNotice, count } = useCart();

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(dismissNotice, SHOW_MS);
    return () => clearTimeout(t);
  }, [notice, dismissNotice]);

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-3 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-50 md:hidden"
    >
      {notice && (
        <div
          key={notice.id}
          className="pointer-events-auto flex items-center gap-3 rounded-card bg-frame p-3 text-sm text-on-frame shadow-lg"
        >
          <Check aria-hidden className="size-5 shrink-0 text-accent" />
          <p className="min-w-0 flex-1">
            <span className="line-clamp-1">
              Added {notice.quantity > 1 ? `${notice.quantity} × ` : ''}
              {notice.name}
            </span>
            <span className="block text-on-frame-2">
              {count} {count === 1 ? 'item' : 'items'} in your cart
            </span>
          </p>
          <Link
            href="/cart"
            onClick={dismissNotice}
            className="inline-flex min-h-11 items-center rounded-btn px-2 font-semibold text-accent underline underline-offset-4"
          >
            View cart
          </Link>
          <button
            type="button"
            onClick={dismissNotice}
            className="inline-flex size-11 items-center justify-center rounded-btn text-on-frame-2 hover:text-on-frame"
          >
            <X aria-hidden className="size-4" />
            <span className="sr-only">Dismiss</span>
          </button>
        </div>
      )}
    </div>
  );
}
