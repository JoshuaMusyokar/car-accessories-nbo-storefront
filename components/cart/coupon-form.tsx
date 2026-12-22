'use client';
// Client component: applies or removes the cart's coupon; the API decides whether it applies.

import { Tag, X } from 'lucide-react';
import { useId, useState, type FormEvent } from 'react';

import { Button } from '@/components/ui/button';
import { errorMessage } from '@/lib/api/errors';
import type { CartCouponDto } from '@/lib/api/types';

import { useCart } from './cart-provider';

export function CouponForm({ coupon }: { coupon: CartCouponDto | null }) {
  const ids = useId();
  const { applyCoupon, removeCoupon } = useCart();
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    setBusy(true);
    setError(null);
    try {
      await applyCoupon(code.trim());
      setCode('');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const drop = async () => {
    setBusy(true);
    setError(null);
    try {
      await removeCoupon();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  if (coupon)
    return (
      <div className="rounded-btn border border-line bg-surface-2 p-3 text-sm">
        <div className="flex items-center justify-between gap-2">
          <p className="flex items-center gap-2 font-semibold text-ink">
            <Tag aria-hidden className="size-4" />
            {coupon.code}
          </p>
          <button
            type="button"
            onClick={() => void drop()}
            disabled={busy}
            className="inline-flex min-h-11 items-center gap-1 text-ink-2 hover:text-ink"
          >
            <X aria-hidden className="size-4" />
            Remove<span className="sr-only"> coupon {coupon.code}</span>
          </button>
        </div>
        {coupon.description && <p className="text-ink-2">{coupon.description}</p>}
        {!coupon.valid && coupon.message && (
          <p className="mt-1 font-medium text-sale">{coupon.message}</p>
        )}
        <p aria-live="polite" className="text-sale">
          {error}
        </p>
      </div>
    );

  return (
    <form onSubmit={submit} noValidate>
      <label htmlFor={`${ids}-code`} className="mb-1 block text-sm font-medium text-ink">
        Coupon code
      </label>
      <div className="flex gap-2">
        <input
          id={`${ids}-code`}
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          maxLength={40}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${ids}-err` : undefined}
          className="h-11 min-w-0 flex-1 rounded-btn border border-line bg-surface px-3 text-[16px] text-ink uppercase aria-invalid:border-sale"
        />
        <Button type="submit" variant="secondary" loading={busy} disabled={!code.trim()}>
          Apply
        </Button>
      </div>
      <p id={`${ids}-err`} aria-live="polite" className="mt-1 text-sm text-sale">
        {error}
      </p>
    </form>
  );
}
