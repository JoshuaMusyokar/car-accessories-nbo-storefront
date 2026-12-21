'use client';
// Client component: filter, sort, chip and page changes run as one React transition, so the old
// results stay on screen (dimmed) until the new ones arrive: no blank page, no layout jump.

import { useRouter } from 'next/navigation';
import { createContext, useContext, useTransition, type MouseEvent, type ReactNode } from 'react';

import { cn } from '@/lib/cn';

interface Nav {
  navigate: (href: string, opts?: { scroll?: boolean }) => void;
  pending: boolean;
}

const NavContext = createContext<Nav | null>(null);

export function CatalogueNav({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const navigate: Nav['navigate'] = (href, { scroll = false } = {}) =>
    start(() => {
      router.push(href, { scroll });
    });
  return <NavContext.Provider value={{ navigate, pending }}>{children}</NavContext.Provider>;
}

export function useCatalogueNav(): Nav {
  const nav = useContext(NavContext);
  if (!nav) throw new Error('useCatalogueNav must be used inside <CatalogueNav>');
  return nav;
}

/**
 * A real link (works without JS, opens in a new tab with a modifier) that, on a plain click,
 * navigates inside the catalogue transition.
 */
export function NavLink({
  href,
  scroll = false,
  className,
  children,
  ...rest
}: {
  href: string;
  scroll?: boolean;
  className?: string;
  children: ReactNode;
  'aria-label'?: string;
  'aria-current'?: 'page';
  rel?: string;
}) {
  const { navigate } = useCatalogueNav();
  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
      return;
    e.preventDefault();
    navigate(href, { scroll });
  };
  return (
    <a href={href} onClick={onClick} className={className} {...rest}>
      {children}
    </a>
  );
}

/** Wraps the results: dimmed and marked busy while a change loads. */
export function ResultsRegion({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const { pending } = useCatalogueNav();
  return (
    <div
      id="results"
      aria-busy={pending || undefined}
      className={cn(
        'scroll-mt-28 transition-opacity duration-150',
        pending && 'pointer-events-none opacity-50',
        className,
      )}
    >
      {children}
    </div>
  );
}
