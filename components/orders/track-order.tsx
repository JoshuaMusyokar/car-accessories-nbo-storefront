'use client';
// Client component: guests look an order up with its number and the phone number on it.

import { useState, type FormEvent } from 'react';

import { Button } from '@/components/ui/button';
import { Field, FormAlert } from '@/components/ui/field';
import { trackOrder } from '@/lib/api/checkout';
import { errorMessage, isNotFound } from '@/lib/api/errors';
import type { OrderDto } from '@/lib/api/types';
import { ORDER_NUMBER } from '@/lib/orders';

import { OrderDetails } from './order-details';
import { OrderTimeline } from './order-status';

export function TrackOrder({ initialNumber }: { initialNumber: string }) {
  const [number, setNumber] = useState(initialNumber);
  const [phone, setPhone] = useState('');
  const [errors, setErrors] = useState<{ number?: string; phone?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [order, setOrder] = useState<OrderDto | null>(null);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const n = number.trim().toUpperCase();
    const found: typeof errors = {};
    if (!ORDER_NUMBER.test(n)) found.number = 'Enter the order number, e.g. CAN-2612-00042';
    if (phone.replace(/\D/g, '').length < 9) found.phone = 'Enter the phone number you used';
    setErrors(found);
    setFormError(null);
    if (found.number || found.phone) {
      const form = e.currentTarget;
      (form.elements.namedItem(found.number ? 'number' : 'phone') as HTMLElement | null)?.focus();
      return;
    }
    setBusy(true);
    try {
      setOrder(await trackOrder(n, phone.trim()));
    } catch (err) {
      setOrder(null);
      setFormError(
        isNotFound(err)
          ? 'We could not find an order with this number and phone number. Check both and try again.'
          : errorMessage(err),
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-3xl">Track your order</h1>
      <p className="mt-1 text-ink-2">
        Enter your order number (from your confirmation email) and the phone number you used.
      </p>
      <form
        onSubmit={submit}
        noValidate
        className="mt-4 grid gap-4 rounded-card border border-line bg-surface p-4 md:grid-cols-[1fr_1fr_auto] md:items-start"
      >
        <Field
          name="number"
          label="Order number"
          autoCapitalize="characters"
          autoComplete="off"
          spellCheck={false}
          required
          value={number}
          onChange={(e) => setNumber(e.target.value)}
          error={errors.number}
        />
        <Field
          name="phone"
          label="Phone number"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          required
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          error={errors.phone}
        />
        <Button type="submit" size="lg" loading={busy} className="md:mt-6">
          Track order
        </Button>
      </form>
      <div className="mt-4">
        <FormAlert message={formError} />
      </div>
      {order && (
        <section aria-label={`Order ${order.orderNumber}`} className="mt-5 space-y-5">
          <h2 className="text-2xl">
            Order <span className="font-mono">{order.orderNumber}</span>
          </h2>
          <OrderDetails order={order} />
          <OrderTimeline entries={order.timeline} />
        </section>
      )}
    </div>
  );
}
