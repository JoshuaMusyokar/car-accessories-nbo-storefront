import Image from 'next/image';
import Link from 'next/link';

import type { PublicSettingsDto } from '@/lib/api/types';

/** The uploaded logo when there is one; otherwise a wordmark from the store name. */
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
        <Wordmark name={storeName} />
      )}
    </Link>
  );
}

/** "Car Accessories NBO" → "CAR ACCESSORIES" + orange "NBO"; any other name renders as-is. */
function Wordmark({ name }: { name: string }) {
  const parts = name.trim().split(/\s+/);
  const last = parts.length > 1 ? parts.pop() : undefined;
  return (
    <span
      aria-hidden
      className="font-display text-xl leading-none font-bold tracking-tight uppercase"
    >
      {parts.join(' ')}
      {last && <span className="text-accent"> {last}</span>}
    </span>
  );
}
