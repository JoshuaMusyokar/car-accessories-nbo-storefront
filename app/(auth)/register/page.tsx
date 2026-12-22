import type { Metadata } from 'next';
import Link from 'next/link';

import { AuthCard } from '@/components/auth/auth-card';
import { RegisterForm } from '@/components/auth/register-form';
import { safeNext } from '@/lib/auth/next-path';

export const metadata: Metadata = { title: 'Create an account' };

type Props = { searchParams: Promise<{ next?: string | string[] }> };

export default async function RegisterPage({ searchParams }: Props) {
  const raw = (await searchParams).next;
  const next = safeNext(Array.isArray(raw) ? raw[0] : raw);
  const login = next === '/account' ? '/login' : `/login?next=${encodeURIComponent(next)}`;
  return (
    <AuthCard
      title="Create an account"
      intro="You can also check out as a guest; an account keeps your orders and saved items in one place."
      footer={
        <>
          Already have an account?{' '}
          <Link
            href={login}
            className="inline-flex min-h-11 items-center font-semibold text-ink underline underline-offset-4"
          >
            Sign in
          </Link>
        </>
      }
    >
      <RegisterForm next={next} />
    </AuthCard>
  );
}
