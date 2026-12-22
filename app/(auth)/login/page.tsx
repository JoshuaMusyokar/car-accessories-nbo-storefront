import type { Metadata } from 'next';
import Link from 'next/link';

import { AuthCard } from '@/components/auth/auth-card';
import { LoginForm } from '@/components/auth/login-form';
import { safeNext } from '@/lib/auth/next-path';

export const metadata: Metadata = { title: 'Sign in' };

type Props = { searchParams: Promise<{ next?: string | string[] }> };

export default async function LoginPage({ searchParams }: Props) {
  const raw = (await searchParams).next;
  const next = safeNext(Array.isArray(raw) ? raw[0] : raw);
  const register = next === '/account' ? '/register' : `/register?next=${encodeURIComponent(next)}`;
  return (
    <AuthCard
      title="Sign in"
      intro="Track your orders, save items for later and check out faster."
      footer={
        <>
          New here?{' '}
          <Link
            href={register}
            className="inline-flex min-h-11 items-center font-semibold text-ink underline underline-offset-4"
          >
            Create an account
          </Link>
        </>
      }
    >
      <LoginForm next={next} />
    </AuthCard>
  );
}
