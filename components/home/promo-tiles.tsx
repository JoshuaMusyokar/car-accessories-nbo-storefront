import Link from 'next/link';

import { ApiImage } from '@/components/ui/api-image';
import { Container } from '@/components/ui/container';
import type { PublicBannerDto } from '@/lib/api/types';
import { cn } from '@/lib/cn';
import { safeHref } from '@/lib/links';

/** Promo banners as tiles: one per row on phones, two side by side from tablets. */
export function PromoTiles({ promos }: { promos: PublicBannerDto[] }) {
  if (promos.length === 0) return null;
  return (
    <Container as="section" aria-label="Offers" className="py-4 md:py-6">
      <ul className={cn('grid gap-3 md:gap-4', promos.length > 1 && 'md:grid-cols-2')}>
        {promos.slice(0, 4).map((p) => {
          const link = safeHref(p.ctaLink);
          const body = (
            <>
              {p.image && (
                <ApiImage
                  image={p.image}
                  alt=""
                  sizes={promos.length > 1 ? '(min-width: 768px) 50vw, 100vw' : '100vw'}
                  className="absolute inset-0 -z-10 object-cover"
                />
              )}
              <div
                aria-hidden
                className={cn(
                  'absolute inset-0 -z-10',
                  p.image ? 'bg-gradient-to-r from-frame via-frame/70 to-transparent' : 'bg-frame',
                )}
              />
              {p.kicker && (
                <p className="font-display text-xs font-semibold tracking-wider text-accent uppercase">
                  {p.kicker}
                </p>
              )}
              <h2 className="mt-1 max-w-sm text-2xl text-on-frame">{p.title}</h2>
              {p.subtitle && <p className="mt-1 max-w-sm text-sm text-on-frame-2">{p.subtitle}</p>}
              {link && p.ctaLabel && (
                <span className="mt-4 inline-flex min-h-11 items-center self-start rounded-btn bg-accent px-4 text-sm font-semibold text-on-accent group-hover:bg-accent-hover">
                  {p.ctaLabel}
                </span>
              )}
            </>
          );
          const cls =
            'group relative isolate flex min-h-48 flex-col justify-center overflow-hidden rounded-card p-5 md:p-8';
          return (
            <li key={p.id}>
              {link ? (
                link.external ? (
                  <a href={link.href} rel="noopener noreferrer" className={cls}>
                    {body}
                  </a>
                ) : (
                  <Link href={link.href} className={cls}>
                    {body}
                  </Link>
                )
              ) : (
                <div className={cls}>{body}</div>
              )}
            </li>
          );
        })}
      </ul>
    </Container>
  );
}
