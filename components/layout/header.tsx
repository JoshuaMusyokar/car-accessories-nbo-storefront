import { Heart, ShoppingCart, User } from 'lucide-react';
import Link from 'next/link';

import { Container } from '@/components/ui/container';
import type { PublicCategoryNode, PublicSettingsDto } from '@/lib/api/types';

import { Logo } from './logo';
import { CartBadge } from '@/components/cart/cart-badge';
import { MyCarChip } from '@/components/vehicle/my-car-chip';

import { HeaderHeight } from './header-height';
import { SearchBox } from './search-box';

const ICON_BASE = 'size-11 items-center justify-center rounded-btn text-on-frame hover:bg-frame-2';
const ICON_LINK = `inline-flex ${ICON_BASE}`;
// Wishlist and account live in the bottom bar on phones.
const DESKTOP_ICON_LINK = `hidden md:inline-flex ${ICON_BASE}`;

/** Sticky ink header. Mobile: logo + icons, search full width underneath. Desktop: one row + category row. */
export function Header({
  settings,
  categories,
}: {
  settings: PublicSettingsDto;
  categories: PublicCategoryNode[];
}) {
  const topLevel = categories.slice(0, 6);
  return (
    <header
      id="site-header"
      className="sticky top-0 z-40 bg-frame text-on-frame shadow-[0_1px_0_var(--frame-line)]"
    >
      <Container className="flex items-center gap-3 py-2 md:gap-6 md:py-3">
        <Logo settings={settings} />
        <SearchBox
          id="site-search-desktop"
          className="hidden flex-1 md:block md:max-w-xl lg:mx-auto"
        />
        {/* Visibility on a wrapper: the chip's own inline-flex would override "hidden". */}
        <div className="hidden max-w-56 lg:block">
          <MyCarChip />
        </div>
        <nav aria-label="Your shop" className="ml-auto flex items-center md:ml-0">
          <Link href="/account/wishlist" className={DESKTOP_ICON_LINK}>
            <Heart aria-hidden className="size-5" />
            <span className="sr-only">Wishlist</span>
          </Link>
          <Link href="/account" className={DESKTOP_ICON_LINK}>
            <User aria-hidden className="size-5" />
            <span className="sr-only">Account</span>
          </Link>
          <Link href="/cart" className={`relative ${ICON_LINK}`}>
            <ShoppingCart aria-hidden className="size-5" />
            <CartBadge />
          </Link>
        </nav>
      </Container>
      {/* Phones: search and the car chip. Tablets: only the car chip (search is in the top row);
          the row takes no space there unless a car is saved. */}
      <Container className="space-y-2 pb-3 md:space-y-0 md:pb-0 md:has-[[data-my-car]]:pb-3 lg:hidden">
        <div className="md:hidden">
          <SearchBox />
        </div>
        <MyCarChip />
      </Container>
      {topLevel.length > 0 && (
        <nav aria-label="Categories" className="hidden border-t border-frame-line md:block">
          <Container as="ul" className="flex items-center gap-1 overflow-x-auto text-sm">
            {topLevel.map((c) => (
              <li key={c.id}>
                <Link
                  href={`/c/${c.slug}`}
                  className="inline-flex min-h-11 items-center rounded-btn px-3 whitespace-nowrap text-on-frame-2 hover:text-on-frame"
                >
                  {c.name}
                </Link>
              </li>
            ))}
            <li className="ml-auto">
              <Link
                href="/cars"
                className="inline-flex min-h-11 items-center px-3 font-semibold whitespace-nowrap text-on-frame hover:text-accent"
              >
                Shop by car
              </Link>
            </li>
            <li>
              <Link
                href="/categories"
                className="inline-flex min-h-11 items-center px-3 font-semibold whitespace-nowrap text-on-frame hover:text-accent"
              >
                All categories
              </Link>
            </li>
          </Container>
        </nav>
      )}
      <HeaderHeight target="site-header" />
    </header>
  );
}
