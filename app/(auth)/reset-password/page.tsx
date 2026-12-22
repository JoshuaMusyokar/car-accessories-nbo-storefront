import type { Metadata } from 'next';
import Link from 'next/link';

import { AuthCard } from '@/components/auth/auth-card';
import { ResetForm } from '@/components/auth/reset-form';
import { buttonClasses } from '@/components/ui/button';

export const metadata: Metadata = { title: 'Choose a new password' };

type Props = { searchParams: Promise<{ token?: string | string[] }> };

/** The emailed link (backend LINK_PATHS.resetPassword) lands here with ?token=. */
export default async function ResetPasswordPage({ searchParams }: Props) {
  const raw = (await searchParams).token;
  const token = Array.isArray(raw) ? raw[0] : raw;
  const valid = !!token && /^[A-Za-z0-9_-]{20,200}$/.test(token);
  return (
    <AuthCard title="Choose a new password">
      {valid ? (
        <ResetForm token={token} />
      ) : (
        <div className="space-y-4">
          <p className="text-ink-2">
            This link is incomplete. Open the link from the email again, or ask for a new one.
          </p>
          <Link href="/forgot-password" className={buttonClasses({ size: 'lg', block: true })}>
            Get a new link
          </Link>
        </div>
      )}
    </AuthCard>
  );
}
