'use client';
// Client component: signs in through the same-origin relay and keeps the session in memory.

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type FormEvent } from 'react';

import { Button } from '@/components/ui/button';
import { Field, FormAlert } from '@/components/ui/field';
import type { SessionResponse } from '@/lib/api/types';
import { relayPost, signedIn } from '@/lib/auth/session';
import { focusFirstError, formErrors, NO_ERRORS } from '@/lib/forms';

import { useSession } from './use-session';

const FIELDS = ['identifier', 'password'] as const;

export function LoginForm({ next }: { next: string }) {
  const router = useRouter();
  const session = useSession();
  const form = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState(NO_ERRORS);
  const [busy, setBusy] = useState(false);

  // Already signed in (another tab, or the back button): carry on.
  useEffect(() => {
    if (session.status === 'signed-in') router.replace(next);
  }, [session.status, next, router]);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setBusy(true);
    setErrors(NO_ERRORS);
    try {
      const s = await relayPost<SessionResponse>('login', {
        identifier: String(data.get('identifier') ?? ''),
        password: String(data.get('password') ?? ''),
      });
      signedIn(s);
      router.replace(next);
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
        name="identifier"
        label="Email or phone number"
        autoComplete="username"
        inputMode="email"
        required
        maxLength={200}
        error={errors.fields.identifier}
      />
      <Field
        name="password"
        type="password"
        label="Password"
        autoComplete="current-password"
        required
        maxLength={200}
        error={errors.fields.password}
      />
      <p className="text-sm">
        <Link
          href="/forgot-password"
          className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4"
        >
          Forgot your password?
        </Link>
      </p>
      <Button type="submit" size="lg" block loading={busy}>
        Sign in
      </Button>
    </form>
  );
}
