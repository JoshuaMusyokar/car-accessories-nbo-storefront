'use client';
// Client component: shows the signed-in shopper's own details from the in-memory session.

import { LogOut, MailWarning } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { useSession } from '@/components/auth/use-session';
import { Button } from '@/components/ui/button';
import { FormAlert } from '@/components/ui/field';
import { resendVerification } from '@/lib/api/account';
import { errorMessage } from '@/lib/api/errors';
import { signOut } from '@/lib/auth/session';
import { formatDate, formatPhone } from '@/lib/format';

import { RecentOrders } from './recent-orders';

export function AccountOverview({ welcome }: { welcome: boolean }) {
  const session = useSession();
  const router = useRouter();
  const [resend, setResend] = useState<{ busy: boolean; message: string | null; ok: boolean }>({
    busy: false,
    message: null,
    ok: true,
  });
  const [leaving, setLeaving] = useState<null | 'one' | 'all'>(null);
  if (session.status !== 'signed-in') return null;
  const { user } = session;
  const first = user.fullName.split(/\s+/)[0];

  const sendAgain = async () => {
    setResend({ busy: true, message: null, ok: true });
    try {
      const r = await resendVerification();
      setResend({
        busy: false,
        ok: true,
        message: r.alreadyVerified
          ? 'Your email is already confirmed.'
          : `We have sent a new link to ${user.email}.`,
      });
    } catch (err) {
      setResend({ busy: false, ok: false, message: errorMessage(err) });
    }
  };

  const leave = async (everywhere: boolean) => {
    setLeaving(everywhere ? 'all' : 'one');
    await signOut(everywhere);
    router.replace('/');
  };

  return (
    <div className="space-y-5">
      <h1 className="text-3xl">Hello, {first}</h1>
      {welcome && <FormAlert tone="success" message="Welcome! Your account is ready." />}

      {!user.emailVerified && (
        <section
          aria-labelledby="verify"
          className="rounded-card border border-warning/40 bg-warning/10 p-4"
        >
          <h2 id="verify" className="flex items-center gap-2 text-lg">
            <MailWarning aria-hidden className="size-5 text-warning" />
            Confirm your email
          </h2>
          <p className="mt-1 text-sm text-ink-2">
            We sent a link to <span className="font-medium text-ink">{user.email}</span>. Confirming
            it lets us send your order updates and password resets there.
          </p>
          <Button variant="secondary" className="mt-3" loading={resend.busy} onClick={sendAgain}>
            Send the link again
          </Button>
          <div className="mt-2">
            <FormAlert tone={resend.ok ? 'success' : 'error'} message={resend.message} />
          </div>
        </section>
      )}

      <section aria-labelledby="details" className="rounded-card border border-line bg-surface p-4">
        <div className="flex items-center justify-between gap-3">
          <h2 id="details" className="text-lg">
            Your details
          </h2>
          <Link
            href="/account/settings"
            className="inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4"
          >
            Edit
          </Link>
        </div>
        <dl className="mt-2 divide-y divide-line text-sm">
          {[
            ['Name', user.fullName],
            ['Email', user.email + (user.emailVerified ? ' (confirmed)' : '')],
            ['Phone', user.phone ? formatPhone(user.phone) : 'Not set'],
            ['Customer since', formatDate(user.createdAt)],
          ].map(([k, v]) => (
            <div key={k} className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-3 py-2.5">
              <dt className="text-ink-2">{k}</dt>
              <dd className="font-medium [overflow-wrap:anywhere] text-ink">{v}</dd>
            </div>
          ))}
        </dl>
      </section>

      <RecentOrders />

      <section aria-labelledby="signout" className="rounded-card border border-line bg-surface p-4">
        <h2 id="signout" className="text-lg">
          Sign out
        </h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button variant="secondary" loading={leaving === 'one'} onClick={() => void leave(false)}>
            <LogOut aria-hidden className="size-4" />
            Sign out
          </Button>
          <Button variant="ghost" loading={leaving === 'all'} onClick={() => void leave(true)}>
            Sign out on all devices
          </Button>
        </div>
      </section>
    </div>
  );
}
