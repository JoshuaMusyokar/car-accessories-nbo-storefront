'use client';
// Client component: opens after "Add to cart" on tablets and desktops. A native <dialog>: focus
// is trapped, Esc closes it and the page behind is inert, with no dialog library.

import { ShoppingCart, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';

import { Button, buttonClasses } from '@/components/ui/button';

import { CartLine } from './cart-line';
import { useCart } from './cart-provider';
import { CartTotals, CheckoutButton, FreeDeliveryProgress } from './cart-summary';

export function CartDrawer() {
  const { cart, drawerOpen, setDrawerOpen } = useCart();
  const dialog = useRef<HTMLDialogElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (drawerOpen && !d.open) d.showModal();
    if (!drawerOpen && d.open) d.close();
  }, [drawerOpen]);

  // Following a link inside (product, cart, checkout) closes it.
  useEffect(() => setDrawerOpen(false), [pathname, setDrawerOpen]);

  const close = () => setDrawerOpen(false);
  const items = cart?.items ?? [];

  return (
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions -- backdrop click; Esc and the Close button cover keyboards
    <dialog
      ref={dialog}
      aria-labelledby="cart-drawer-title"
      onClose={close}
      onClick={(e) => e.target === dialog.current && close()}
      className="m-0 ml-auto h-dvh max-h-none w-full max-w-md bg-surface p-0 text-ink backdrop:bg-black/50 open:flex open:flex-col"
    >
      <div className="flex items-center justify-between border-b border-line px-5 py-3">
        <h2 id="cart-drawer-title" className="text-xl">
          Your cart{cart && cart.itemCount > 0 ? ` (${cart.itemCount})` : ''}
        </h2>
        <Button variant="ghost" size="icon" onClick={close}>
          <X aria-hidden className="size-5" />
          <span className="sr-only">Close</span>
        </Button>
      </div>

      {items.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
          <ShoppingCart aria-hidden className="size-8 text-ink-3" />
          <p className="font-semibold">Your cart is empty</p>
          <Link href="/shop" className={buttonClasses({ variant: 'secondary' })}>
            Browse accessories
          </Link>
        </div>
      ) : (
        <>
          <ul className="flex-1 divide-y divide-line overflow-y-auto px-5">
            {items.map((item) => (
              <CartLine key={item.productId} item={item} compact />
            ))}
          </ul>
          {cart && (
            <div className="space-y-3 border-t border-line px-5 py-4">
              <FreeDeliveryProgress cart={cart} />
              <CartTotals cart={cart} />
              <CheckoutButton cart={cart} />
              <Link href="/cart" className={buttonClasses({ variant: 'secondary', block: true })}>
                View cart
              </Link>
            </div>
          )}
        </>
      )}
    </dialog>
  );
}
