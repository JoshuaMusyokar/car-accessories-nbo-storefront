'use client';
// Client component: the heart reflects this shopper's saved list and toggles it.

import { Heart } from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';

import { useSession } from '@/components/auth/use-session';
import { buttonClasses } from '@/components/ui/button';
import { errorMessage } from '@/lib/api/errors';
import { loginHref } from '@/lib/auth/next-path';
import { cn } from '@/lib/cn';

import { useWishlist } from './wishlist-provider';

/** Signed out, a tap goes to sign-in and comes back here. */
export function WishlistButton({
  productId,
  productName,
}: {
  productId: string;
  productName: string;
}) {
  const session = useSession();
  const { ids, toggle } = useWishlist();
  const router = useRouter();
  const pathname = usePathname();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const saved = ids?.has(productId) ?? false;

  const onClick = async () => {
    if (session.status !== 'signed-in') {
      router.push(loginHref(pathname));
      return;
    }
    setBusy(true);
    setMessage(null);
    try {
      const now = await toggle(productId);
      setMessage(now ? 'Saved to your wishlist' : 'Removed from your wishlist');
    } catch (err) {
      setMessage(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-x-3">
      <button
        type="button"
        onClick={onClick}
        disabled={busy || (session.status === 'signed-in' && ids === null)}
        aria-pressed={session.status === 'signed-in' ? saved : undefined}
        className={cn(buttonClasses({ variant: 'ghost' }), '-ml-3')}
      >
        <Heart aria-hidden className={cn('size-5', saved && 'fill-sale text-sale')} />
        {saved ? 'Saved' : 'Save for later'}
        <span className="sr-only">: {productName}</span>
      </button>
      <p aria-live="polite" className="text-sm text-ink-2">
        {message}
      </p>
    </div>
  );
}
