import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import { AccountGate } from '@/components/account/account-gate';
import { AccountNav } from '@/components/account/account-nav';
import { UnreadProvider } from '@/components/account/unread-provider';
import { Container } from '@/components/ui/container';

export const metadata: Metadata = {
  title: { template: '%s | My account', default: 'My account' },
  robots: { index: false, follow: false },
};

export default function AccountLayout({ children }: { children: ReactNode }) {
  return (
    <Container className="py-5 md:py-8">
      <UnreadProvider>
        <div className="grid gap-5 lg:grid-cols-[220px_1fr] lg:gap-10">
          <AccountNav />
          <div className="min-w-0">
            <AccountGate>{children}</AccountGate>
          </div>
        </div>
      </UnreadProvider>
    </Container>
  );
}
