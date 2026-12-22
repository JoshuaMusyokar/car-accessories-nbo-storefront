import type { Metadata } from 'next';
import Link from 'next/link';

import { AuthCard } from '@/components/auth/auth-card';
import { VerifyEmail } from '@/components/auth/verify-email';
import { buttonClasses } from '@/components/ui/button';

export const metadata: Metadata = { title: 'Confirm your email' };

type Props = { searchParams: Promise<{ token?: string | string[] }> };

/** The emailed link (backend LINK_PATHS.verifyEmail) lands here with ?token=. */
export default async function VerifyEmailPage({ searchParams }: Props) {
  const raw = (await searchParams).token;
  const token = Array.isArray(raw) ? raw[0] : raw;
  const valid = !!token && /^[A-Za-z0-9_-]{20,200}$/.test(token);
  return (
    <AuthCard title="Confirm your email">
      {valid ? (
        <VerifyEmail token={token} />
      ) : (
        <div className="space-y-4">
          <p className="text-ink-2">
            This link is incomplete. Open the link from the email again, or send a new one from your
            account page.
          </p>
          <Link href="/account" className={buttonClasses({ size: 'lg', block: true })}>
            Go to my account
          </Link>
        </div>
      )}
    </AuthCard>
  );
}
