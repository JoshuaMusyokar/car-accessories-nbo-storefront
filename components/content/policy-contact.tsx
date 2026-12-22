import Link from 'next/link';

import type { PublicSettingsDto } from '@/lib/api/types';
import { formatPhone, telHref, whatsappHref } from '@/lib/format';

/** "WhatsApp …, call …, or email …" from the store settings; the contact page when none are set. */
export function PolicyContact({ settings: s }: { settings: PublicSettingsDto }) {
  const ways = [
    s.whatsappNumber && (
      <a key="wa" href={whatsappHref(s.whatsappNumber)} rel="noopener noreferrer" target="_blank">
        WhatsApp us
      </a>
    ),
    s.phone && (
      <a key="tel" href={telHref(s.phone)} className="tabular">
        call {formatPhone(s.phone)}
      </a>
    ),
    s.email && (
      <a key="mail" href={`mailto:${s.email}`} className="break-all">
        email {s.email}
      </a>
    ),
  ].filter(Boolean);
  if (ways.length === 0) return <Link href="/contact">contact us</Link>;
  return (
    <>
      {ways.map((w, i) => (
        <span key={i}>
          {i > 0 && (i === ways.length - 1 ? ' or ' : ', ')}
          {w}
        </span>
      ))}
    </>
  );
}
