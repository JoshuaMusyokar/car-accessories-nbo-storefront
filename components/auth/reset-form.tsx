'use client';
// Client component: sets a new password with the emailed token.

import Link from 'next/link';
import { useRef, useState, type FormEvent } from 'react';

import { Button, buttonClasses } from '@/components/ui/button';
import { Field, FormAlert } from '@/components/ui/field';
import { resetPassword } from '@/lib/api/account';
import { focusFirstError, formErrors, NO_ERRORS } from '@/lib/forms';

export function ResetForm({ token }: { token: string }) {
  const form = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState(NO_ERRORS);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const password = String(data.get('password') ?? '');
    if (password !== String(data.get('confirm') ?? '')) {
      setErrors({ form: null, fields: { confirm: 'The two passwords do not match' } });
      focusFirstError(form.current, { confirm: 'x' });
      return;
    }
    setBusy(true);
    setErrors(NO_ERRORS);
    try {
      await resetPassword(token, password);
      setDone(true);
    } catch (err) {
      const fe = formErrors(err, ['password']);
      setErrors(fe);
      focusFirstError(form.current, fe.fields);
    } finally {
      setBusy(false);
    }
  };

  if (done)
    return (
      <div className="space-y-4">
        <FormAlert
          tone="success"
          message="Your password has been changed. Sign in with the new one."
        />
        <Link href="/login" className={buttonClasses({ size: 'lg', block: true })}>
          Sign in
        </Link>
      </div>
    );

  return (
    <form ref={form} onSubmit={submit} className="space-y-4">
      <FormAlert message={errors.form} />
      <Field
        name="password"
        type="password"
        label="New password"
        autoComplete="new-password"
        hint="At least 8 characters, with a letter and a number."
        required
        minLength={8}
        maxLength={200}
        error={errors.fields.password}
      />
      <Field
        name="confirm"
        type="password"
        label="Repeat the new password"
        autoComplete="new-password"
        required
        maxLength={200}
        error={errors.fields.confirm}
      />
      <Button type="submit" size="lg" block loading={busy}>
        Change password
      </Button>
      {errors.form && (
        <p className="text-sm">
          Link expired?{' '}
          <Link href="/forgot-password" className="font-semibold underline underline-offset-4">
            Get a new one
          </Link>
        </p>
      )}
    </form>
  );
}
