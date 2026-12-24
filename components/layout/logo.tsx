import Image from 'next/image';
import Link from 'next/link';

import type { PublicSettingsDto } from '@/lib/api/types';

/**
 * The logo uploaded in Store settings when there is one; otherwise the shop's own logo, in white for the dark
 * header (public/brand, traced from the logo the shop supplied).
 */
export function Logo({ settings }: { settings: Pick<PublicSettingsDto, 'storeName' | 'logo'> }) {
  const { storeName, logo } = settings;
  return (
    <Link
      href="/"
      className="inline-flex min-h-11 shrink-0 items-center rounded-btn text-on-frame"
      aria-label={`${storeName}, home`}
    >
      {logo ? (
        <Image
          src={logo.thumbUrl}
          alt=""
          width={160}
          height={40}
          priority
          className="h-9 w-auto object-contain"
        />
      ) : (
        <BrandLogo priority className="h-9 w-auto md:h-10" />
      )}
    </Link>
  );
}

/** The built-in logo (car and name) in white, for dark backgrounds. Decorative: the caller names the link. */
export function BrandLogo({ className, priority }: { className?: string; priority?: boolean }) {
  return (
    <Image
      src="/brand/logo-white.svg"
      alt=""
      width={809}
      height={164}
      priority={priority}
      unoptimized
      className={className}
    />
  );
}
