'use client';
// Client component: highlights the current section and shows the unread-notification count.

import { Bell, Heart, MapPin, Package, Settings, Star, User } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';

import { cn } from '@/lib/cn';

import { useUnread } from './unread-provider';

const LINKS = [
  { href: '/account', label: 'My account', Icon: User },
  { href: '/account/orders', label: 'Orders', Icon: Package },
  { href: '/account/addresses', label: 'Addresses', Icon: MapPin },
  { href: '/account/wishlist', label: 'Wishlist', Icon: Heart },
  { href: '/account/reviews', label: 'Reviews', Icon: Star },
  { href: '/account/notifications', label: 'Notifications', Icon: Bell },
  { href: '/account/settings', label: 'Settings', Icon: Settings },
];

const isActive = (pathname: string, href: string) =>
  href === '/account' ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

export function AccountNav() {
  const pathname = usePathname();
  const { unread } = useUnread();
  const scroller = useRef<HTMLElement>(null);

  // Phones: the sections scroll sideways, so bring the current one into view (horizontally only;
  // the page itself does not move).
  useEffect(() => {
    const nav = scroller.current;
    const active = nav?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!nav || !active || nav.scrollWidth <= nav.clientWidth) return;
    nav.scrollLeft = active.offsetLeft - (nav.clientWidth - active.offsetWidth) / 2;
  }, [pathname]);

  return (
    <nav
      ref={scroller}
      aria-label="Account"
      className="relative -mx-4 overflow-x-auto px-4 lg:mx-0 lg:px-0"
    >
      <ul className="flex gap-2 lg:flex-col lg:gap-1">
        {LINKS.map(({ href, label, Icon }) => {
          const active = isActive(pathname, href);
          const count = href === '/account/notifications' ? unread : 0;
          return (
            <li key={href} className="shrink-0">
              <Link
                href={href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-medium lg:rounded-btn lg:border-0',
                  active
                    ? 'border-ink bg-ink text-surface lg:bg-surface-2 lg:text-ink'
                    : 'border-line bg-surface text-ink hover:bg-surface-2 lg:bg-transparent',
                )}
              >
                <Icon aria-hidden className="size-4" />
                {label}
                {count > 0 && (
                  <span className="ml-auto inline-flex min-w-5 items-center justify-center rounded-full bg-accent px-1.5 text-[11px] font-bold text-on-accent">
                    {count > 99 ? '99+' : count}
                    <span className="sr-only"> unread</span>
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
