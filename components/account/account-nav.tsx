'use client';
// Client component: highlights the current section.

import { Heart, User } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { cn } from '@/lib/cn';

/** Sections that exist so far; orders, addresses, reviews and settings join in Phase 8. */
const LINKS = [
  { href: '/account', label: 'My account', Icon: User },
  { href: '/account/wishlist', label: 'Wishlist', Icon: Heart },
];

export function AccountNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Account" className="-mx-4 overflow-x-auto px-4 lg:mx-0 lg:px-0">
      <ul className="flex gap-2 lg:flex-col lg:gap-1">
        {LINKS.map(({ href, label, Icon }) => {
          const active = pathname === href;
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
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
