'use client';
// Client component: the unread-notification count for the account menu badge, shared so the
// notifications page can update it after "mark as read" without another request.

import { usePathname } from 'next/navigation';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

import { useSession } from '@/components/auth/use-session';
import { fetchUnreadCount } from '@/lib/api/account';

const UnreadContext = createContext<{ unread: number; setUnread: (n: number) => void }>({
  unread: 0,
  setUnread: () => {},
});

export function UnreadProvider({ children }: { children: ReactNode }) {
  const session = useSession();
  const pathname = usePathname();
  const [unread, setUnread] = useState(0);

  // Checked when signed in and on each move within the account area (cheap: one count).
  useEffect(() => {
    if (session.status !== 'signed-in') return;
    const ctrl = new AbortController();
    fetchUnreadCount(ctrl.signal)
      .then((r) => setUnread(r.unread))
      .catch(() => {
        // The badge is a hint; the notifications page shows errors in full.
      });
    return () => ctrl.abort();
  }, [session.status, pathname]);

  return <UnreadContext.Provider value={{ unread, setUnread }}>{children}</UnreadContext.Provider>;
}

export const useUnread = () => useContext(UnreadContext);
