import Link from 'next/link';

import { buttonClasses } from '@/components/ui/button';
import { srcSetOf } from '@/components/ui/api-image';
import { Container } from '@/components/ui/container';
import type { PublicBannerDto } from '@/lib/api/types';
import { cn } from '@/lib/cn';
import { safeHref } from '@/lib/links';

import { RailScroller } from './rail-scroller';

const TITLE = 'max-w-2xl text-[clamp(1.875rem,1.2rem+3vw,3rem)] leading-[1.05] text-on-frame';

function Cta({ banner }: { banner: PublicBannerDto }) {
  const link = safeHref(banner.ctaLink);
  if (!link || !banner.ctaLabel) return null;
  const cls = buttonClasses({ size: 'lg', className: 'mt-6 w-full sm:w-auto' });
  return link.external ? (
    <a href={link.href} rel="noopener noreferrer" className={cls}>
      {banner.ctaLabel}
    </a>
  ) : (
    <Link href={link.href} className={cls}>
      {banner.ctaLabel}
    </Link>
  );
}

/**
 * One hero slide. Art direction: the portrait `mobileImage` below 768 px, the wide image above.
 * Text sits on a dark gradient so it stays readable whatever the photo.
 */
function Slide({ banner, first }: { banner: PublicBannerDto; first: boolean }) {
  const wide = banner.image;
  const narrow = banner.mobileImage ?? banner.image;
  const Heading = first ? 'h1' : 'h2';
  return (
    <div
      className={cn(
        'relative isolate flex overflow-hidden bg-frame md:items-center',
        // A photo needs room to be seen; text alone only needs its own height.
        wide
          ? 'min-h-[420px] items-end md:min-h-[460px]'
          : 'min-h-[260px] items-center md:min-h-[360px]',
      )}
    >
      {wide && narrow && (
        <picture>
          <source media="(max-width: 767px)" srcSet={srcSetOf(narrow)} sizes="100vw" />
          {/* Pre-sized by the API; art direction needs <picture>. */}
          <img
            src={wide.url}
            srcSet={srcSetOf(wide)}
            sizes="100vw"
            alt=""
            loading={first ? 'eager' : 'lazy'}
            fetchPriority={first ? 'high' : undefined}
            decoding="async"
            className="absolute inset-0 -z-10 size-full object-cover"
          />
        </picture>
      )}
      <div
        aria-hidden
        className={cn(
          'absolute inset-0 -z-10',
          wide
            ? 'bg-gradient-to-t from-frame via-frame/80 to-frame/10 md:bg-gradient-to-r md:from-frame md:via-frame/75 md:to-transparent'
            : 'bg-[radial-gradient(ellipse_at_top_right,var(--frame-2),var(--frame)_60%)]',
        )}
      />
      <Container className="py-10 md:py-16">
        {banner.kicker && (
          <p className="mb-2 font-display text-sm font-semibold tracking-wider text-accent uppercase">
            {banner.kicker}
          </p>
        )}
        <Heading className={TITLE}>{banner.title}</Heading>
        {banner.subtitle && (
          <p className="mt-3 max-w-xl text-on-frame-2 md:text-lg">{banner.subtitle}</p>
        )}
        <Cta banner={banner} />
      </Container>
    </div>
  );
}

/**
 * Hero banners from the admin. Several banners become a swipeable row (never autoplaying);
 * with none, the store name and tagline stand in.
 */
export function Hero({
  banners,
  storeName,
  tagline,
}: {
  banners: PublicBannerDto[];
  storeName: string;
  tagline: string | null;
}) {
  const first = banners[0];
  if (!first) {
    return (
      <Slide
        first
        banner={{
          id: 'fallback',
          title: storeName,
          subtitle: tagline,
          kicker: null,
          ctaLabel: 'Shop all products',
          ctaLink: '/shop',
          image: null,
          mobileImage: null,
        }}
      />
    );
  }
  if (banners.length === 1) return <Slide banner={first} first />;
  return (
    <section aria-label="Featured" className="bg-frame">
      <RailScroller label="featured offers" arrowsInside className="gap-0 pb-0 md:gap-0">
        {banners.map((b, i) => (
          <li
            key={b.id}
            className="w-full shrink-0 snap-start"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${banners.length}`}
          >
            <Slide banner={b} first={i === 0} />
          </li>
        ))}
      </RailScroller>
    </section>
  );
}
