'use client';
// Client component: confirms the email as soon as the emailed link is opened.

import { CircleCheck } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

import { buttonClasses } from '@/components/ui/button';
import { FormAlert } from '@/components/ui/field';
import { verifyEmail } from '@/lib/api/account';
import { errorMessage } from '@/lib/api/errors';
import { updateUser } from '@/lib/auth/session';

export function VerifyEmail({ token }: { token: string }) {
  const [state, setState] = useState<'working' | 'done' | { error: string }>('working');
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return; // React dev mode mounts twice; the token is single-use.
    started.current = true;
    verifyEmail(token)
      .then((user) => {
        updateUser(user);
        setState('done');
      })
      .catch((err: unknown) => setState({ error: errorMessage(err) }));
  }, [token]);

  if (state === 'working')
    return (
      <p role="status" className="text-ink-2">
        Confirming your email…
      </p>
    );
  if (state === 'done')
    return (
      <div className="space-y-4">
        <p role="status" className="flex items-center gap-2 font-medium text-ink">
          <CircleCheck aria-hidden className="size-5 text-success" />
          Your email is confirmed. Thank you!
        </p>
        <Link href="/shop" className={buttonClasses({ size: 'lg', block: true })}>
          Continue shopping
        </Link>
      </div>
    );
  return (
    <div className="space-y-4">
      <FormAlert message={state.error} />
      <p className="text-sm text-ink-2">
        The link may have expired or already been used. Sign in and send a new one from your account
        page.
      </p>
      <Link
        href="/account"
        className={buttonClasses({ variant: 'secondary', size: 'lg', block: true })}
      >
        Go to my account
      </Link>
    </div>
  );
}
