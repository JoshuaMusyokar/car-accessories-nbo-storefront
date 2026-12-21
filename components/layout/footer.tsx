import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';

import { Container } from '@/components/ui/container';
import type { PublicCategoryNode, PublicSettingsDto, SocialNetwork } from '@/lib/api/types';
import { formatPhone, telHref, whatsappHref } from '@/lib/format';

const SOCIAL_LABELS: Record<SocialNetwork, string> = {
  facebook: 'Facebook',
  instagram: 'Instagram',
  tiktok: 'TikTok',
  youtube: 'YouTube',
  x: 'X',
};

const HELP_LINKS = [
  { href: '/track-order', label: 'Track your order' },
  { href: '/delivery', label: 'Delivery' },
  { href: '/returns', label: 'Returns' },
  { href: '/contact', label: 'Contact us' },
  { href: '/privacy', label: 'Privacy' },
  { href: '/terms', label: 'Terms' },
];

const LINK = 'inline-flex min-h-11 items-center text-on-frame-2 hover:text-on-frame';

function Column({
  title,
  className,
  children,
}: {
  title: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={className}>
      <h2 className="mb-2 font-display text-base font-semibold text-on-frame">{title}</h2>
      {children}
    </div>
  );
}

function ContactRow({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <li className="flex items-start gap-2">
      <span className="mt-3.5 shrink-0 text-on-frame-2">{icon}</span>
      <span className="min-w-0">{children}</span>
    </li>
  );
}

/** Everything here comes from settings and the category tree: no business details are hardcoded. */
export function Footer({
  settings,
  categories,
}: {
  settings: PublicSettingsDto;
  categories: PublicCategoryNode[];
}) {
  const s = settings;
  const socials = (Object.entries(s.socialLinks) as [SocialNetwork, string | null][]).filter(
    (e): e is [SocialNetwork, string] => Boolean(e[1]),
  );
  // The stored address often ends with the city already; don't print "Nairobi, Nairobi".
  const address =
    s.address && s.city && s.address.toLowerCase().includes(s.city.toLowerCase())
      ? s.address
      : [s.address, s.city].filter(Boolean).join(', ');
  const icon = 'size-4';

  return (
    <footer className="bg-frame text-sm text-on-frame-2">
      <Container className="grid grid-cols-2 gap-x-4 gap-y-8 py-10 lg:grid-cols-4 lg:py-14">
        <div className="col-span-2 lg:col-span-1">
          <p className="font-display text-xl font-bold text-on-frame">{s.storeName}</p>
          {s.tagline && <p className="mt-2 max-w-xs">{s.tagline}</p>}
          {socials.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-x-4" aria-label="Social media">
              {socials.map(([network, url]) => (
                <li key={network}>
                  <a href={url} rel="noopener noreferrer" target="_blank" className={LINK}>
                    {SOCIAL_LABELS[network]}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>

        {categories.length > 0 && (
          <Column title="Shop">
            <ul>
              {categories.slice(0, 6).map((c) => (
                <li key={c.id}>
                  <Link href={`/c/${c.slug}`} className={LINK}>
                    {c.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/categories" className={LINK}>
                  All categories
                </Link>
              </li>
            </ul>
          </Column>
        )}

        <Column title="Help">
          <ul>
            {HELP_LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className={LINK}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </Column>

        <Column title="Contact" className="col-span-2 lg:col-span-1">
          <ul className="space-y-0.5">
            {s.phone && (
              <ContactRow icon={<Phone aria-hidden className={icon} />}>
                <a href={telHref(s.phone)} className={`${LINK} tabular`}>
                  {formatPhone(s.phone)}
                </a>
              </ContactRow>
            )}
            {s.whatsappNumber && (
              <ContactRow icon={<MessageCircle aria-hidden className={icon} />}>
                <a
                  href={whatsappHref(s.whatsappNumber)}
                  rel="noopener noreferrer"
                  target="_blank"
                  className={LINK}
                >
                  WhatsApp us
                </a>
              </ContactRow>
            )}
            {s.email && (
              <ContactRow icon={<Mail aria-hidden className={icon} />}>
                <a href={`mailto:${s.email}`} className={`${LINK} break-all`}>
                  {s.email}
                </a>
              </ContactRow>
            )}
            {address && (
              <ContactRow icon={<MapPin aria-hidden className={icon} />}>
                {s.mapUrl ? (
                  <a href={s.mapUrl} rel="noopener noreferrer" target="_blank" className={LINK}>
                    {address}
                  </a>
                ) : (
                  <span className="inline-flex min-h-11 items-center">{address}</span>
                )}
              </ContactRow>
            )}
          </ul>
          {s.openingHours.length > 0 && (
            <div className="mt-3 flex items-start gap-2">
              <Clock aria-hidden className={`${icon} mt-0.5 shrink-0`} />
              <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
                {s.openingHours.map((h) => (
                  <div key={h.days} className="contents">
                    <dt className="text-on-frame">{h.days}</dt>
                    <dd className="tabular">{h.hours}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </Column>
      </Container>
      <div className="border-t border-frame-line">
        <Container className="py-4 text-xs">
          © {new Date().getFullYear()} {s.storeName}
        </Container>
      </div>
    </footer>
  );
}
