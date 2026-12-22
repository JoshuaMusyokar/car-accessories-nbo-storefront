'use client';
// Client component: the count comes from the browser's cart.

import { useCart } from './cart-provider';

/** Count bubble on the cart icon; also gives the link its accessible name ("Cart, 3 items"). */
export function CartBadge() {
  const { count } = useCart();
  return (
    <>
      <span className="sr-only">
        Cart{count > 0 ? `, ${count} ${count === 1 ? 'item' : 'items'}` : ''}
      </span>
      {count > 0 && (
        <span
          aria-hidden
          className="absolute top-1 right-0.5 min-w-5 rounded-full bg-accent px-1 text-center text-[11px] leading-5 font-bold text-on-accent tabular"
        >
          {count > 99 ? '99+' : count}
        </span>
      )}
    </>
  );
}
