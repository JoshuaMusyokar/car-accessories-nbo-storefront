'use client';
// Client component: asks the API to email a reset link. The answer is the same whether or not
// the email is registered, so the page cannot be used to find out who has an account.

import { useRef, useState, type FormEvent } from 'react';

import { Button } from '@/components/ui/button';
import { Field, FormAlert } from '@/components/ui/field';
import { forgotPassword } from '@/lib/api/account';
import { focusFirstError, formErrors, NO_ERRORS } from '@/lib/forms';

export function ForgotForm() {
  const form = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState(NO_ERRORS);
  const [busy, setBusy] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get('email') ?? '').trim();
    setBusy(true);
    setErrors(NO_ERRORS);
    try {
      await forgotPassword(email);
      setSentTo(email);
    } catch (err) {
      const fe = formErrors(err, ['email']);
      setErrors(fe);
      focusFirstError(form.current, fe.fields);
    } finally {
      setBusy(false);
    }
  };

  if (sentTo)
    return (
      <FormAlert
        tone="success"
        message={`If an account uses ${sentTo}, we have emailed it a link to choose a new password. The link works for a limited time; check your spam folder if it does not arrive.`}
      />
    );

  return (
    <form ref={form} onSubmit={submit} className="space-y-4">
      <FormAlert message={errors.form} />
      <Field
        name="email"
        type="email"
        label="Email"
        autoComplete="email"
        required
        maxLength={200}
        error={errors.fields.email}
      />
      <Button type="submit" size="lg" block loading={busy}>
        Email me a reset link
      </Button>
    </form>
  );
}
