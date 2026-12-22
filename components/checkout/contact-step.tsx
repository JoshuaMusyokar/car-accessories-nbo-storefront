'use client';
// Client component: a controlled form inside the checkout.

import Link from 'next/link';
import type { FormEvent } from 'react';

import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { loginHref } from '@/lib/auth/next-path';
import type { ContactForm } from '@/lib/checkout/form';

export function ContactStep({
  value,
  onChange,
  errors,
  signedIn,
  onContinue,
}: {
  value: ContactForm;
  onChange: (next: ContactForm) => void;
  errors: Record<string, string>;
  signedIn: boolean;
  onContinue: (e: FormEvent<HTMLFormElement>) => void;
}) {
  const set = (k: keyof ContactForm) => (e: { target: { value: string } }) =>
    onChange({ ...value, [k]: e.target.value });
  return (
    <form onSubmit={onContinue} noValidate className="space-y-4">
      {!signedIn && (
        <p className="text-sm text-ink-2">
          Have an account?{' '}
          <Link
            href={loginHref('/checkout')}
            className="font-semibold text-ink underline underline-offset-4"
          >
            Sign in
          </Link>{' '}
          for saved addresses and order history, or continue as a guest.
        </p>
      )}
      <Field
        name="contact.fullName"
        label="Full name"
        autoComplete="name"
        required
        value={value.fullName}
        onChange={set('fullName')}
        error={errors['contact.fullName']}
      />
      <div className="grid gap-4 md:grid-cols-2">
        <Field
          name="contact.phone"
          label="Phone number"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          hint="We call or text this number about your order, e.g. 0712 345 678"
          required
          value={value.phone}
          onChange={set('phone')}
          error={errors['contact.phone']}
        />
        <Field
          name="contact.email"
          label="Email"
          type="email"
          inputMode="email"
          autoComplete="email"
          hint="For your order confirmation"
          required
          value={value.email}
          onChange={set('email')}
          error={errors['contact.email']}
        />
      </div>
      <Button type="submit" size="lg" className="w-full md:w-auto">
        Continue to delivery
      </Button>
    </form>
  );
}
