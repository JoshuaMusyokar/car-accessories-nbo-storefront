'use client';
// Client component: highlights the current tab (usePathname) and the Search tab focuses the header field.

import { House, LayoutGrid, Search, ShoppingCart, User } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

const ITEM =
  'flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-[11px] font-medium leading-none';

function isActive(pathname: string, href: string) {
  return href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);
}

/** Fixed bottom tabs on phones (< 768 px), above the iOS home indicator. */
export function BottomNav() {
  const pathname = usePathname();
  // Checkout has its own sticky action bar; two fixed bars would crowd a small screen.
  if (pathname.startsWith('/checkout')) return null;

  const tab = (href: string, label: string, icon: ReactNode) => {
    const active = isActive(pathname, href);
    return (
      <li className="flex flex-1">
        <Link
          href={href}
          aria-current={active ? 'page' : undefined}
          className={cn(ITEM, active ? 'text-accent' : 'text-on-frame-2')}
        >
          {icon}
          {label}
        </Link>
      </li>
    );
  };

  const focusSearch = () => {
    const input = document.getElementById('site-search');
    if (!(input instanceof HTMLInputElement)) return;
    window.scrollTo({ top: 0 });
    input.focus();
  };

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-frame-line bg-frame pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className="flex">
        {tab('/', 'Home', <House aria-hidden className="size-5" />)}
        {tab('/categories', 'Categories', <LayoutGrid aria-hidden className="size-5" />)}
        <li className="flex flex-1">
          <button type="button" onClick={focusSearch} className={cn(ITEM, 'text-on-frame-2')}>
            <Search aria-hidden className="size-5" />
            Search
          </button>
        </li>
        {tab('/cart', 'Cart', <ShoppingCart aria-hidden className="size-5" />)}
        {tab('/account', 'Account', <User aria-hidden className="size-5" />)}
      </ul>
    </nav>
  );
}
