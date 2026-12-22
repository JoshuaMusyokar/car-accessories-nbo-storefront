'use client';
// Client component: creates the account through the relay, which also signs the shopper in.

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type FormEvent } from 'react';

import { Button } from '@/components/ui/button';
import { Field, FormAlert } from '@/components/ui/field';
import type { SessionResponse } from '@/lib/api/types';
import { relayPost, signedIn } from '@/lib/auth/session';
import { focusFirstError, formErrors, NO_ERRORS } from '@/lib/forms';

import { useSession } from './use-session';

const FIELDS = ['fullName', 'email', 'phone', 'password'] as const;

export function RegisterForm({ next }: { next: string }) {
  const router = useRouter();
  const session = useSession();
  const form = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState(NO_ERRORS);
  const [busy, setBusy] = useState(false);
  const done = useRef(false);

  useEffect(() => {
    if (session.status === 'signed-in' && !done.current) router.replace(next);
  }, [session.status, next, router]);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const value = (k: string) => String(data.get(k) ?? '');
    setBusy(true);
    setErrors(NO_ERRORS);
    try {
      const s = await relayPost<SessionResponse>('register', {
        fullName: value('fullName'),
        email: value('email'),
        phone: value('phone'),
        password: value('password'),
      });
      done.current = true;
      signedIn(s);
      // New accounts land on the account page, which asks them to confirm their email.
      router.replace(next === '/account' ? '/account?welcome=1' : next);
    } catch (err) {
      const fe = formErrors(err, FIELDS);
      setErrors(fe);
      focusFirstError(form.current, fe.fields);
      setBusy(false);
    }
  };

  return (
    <form ref={form} onSubmit={submit} className="space-y-4">
      <FormAlert message={errors.form} />
      <Field
        name="fullName"
        label="Full name"
        autoComplete="name"
        required
        minLength={2}
        maxLength={100}
        error={errors.fields.fullName}
      />
      <Field
        name="email"
        type="email"
        label="Email"
        autoComplete="email"
        required
        maxLength={200}
        error={errors.fields.email}
      />
      <Field
        name="phone"
        type="tel"
        label="Phone number"
        autoComplete="tel"
        inputMode="tel"
        placeholder="0712 345 678"
        hint="For delivery updates. You can also sign in with it."
        required
        maxLength={30}
        error={errors.fields.phone}
      />
      <Field
        name="password"
        type="password"
        label="Password"
        autoComplete="new-password"
        hint="At least 8 characters, with a letter and a number."
        required
        minLength={8}
        maxLength={200}
        error={errors.fields.password}
      />
      <Button type="submit" size="lg" block loading={busy}>
        Create account
      </Button>
    </form>
  );
}
