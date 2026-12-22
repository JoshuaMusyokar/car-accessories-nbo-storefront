'use client';
// Client component: the account area needs the in-memory session, which only exists in the
// browser. Signed-out visitors go to sign-in and come back here afterwards.

import { usePathname, useRouter } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';

import { useSession } from '@/components/auth/use-session';
import { Skeleton } from '@/components/ui/skeleton';
import { loginHref } from '@/lib/auth/next-path';

export function AccountGate({ children }: { children: ReactNode }) {
  const session = useSession();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (session.status === 'signed-out') {
      const search = window.location.search;
      router.replace(loginHref(`${pathname}${search}`));
    }
  }, [session.status, pathname, router]);

  if (session.status !== 'signed-in')
    return (
      <div className="space-y-3">
        <span role="status" className="sr-only">
          {session.status === 'signed-out' ? 'Taking you to sign in…' : 'Loading your account…'}
        </span>
        <Skeleton className="h-9 w-56" />
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-28 w-full" />
      </div>
    );
  return children;
}
