import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';

import { ContentPage, Section } from '@/components/content/content-page';
import { buttonClasses } from '@/components/ui/button';
import { getSettings } from '@/lib/api/settings';
import { formatPhone, storeAddress, telHref, whatsappHref } from '@/lib/format';

export const revalidate = 600;

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  return {
    title: 'Contact us',
    description: `Call, WhatsApp, email or visit ${s.storeName}${s.city ? ` in ${s.city}` : ''}.`,
    alternates: { canonical: '/contact' },
  };
}

function Card({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <li className="!pl-0">
      <article className="flex h-full gap-3 rounded-card border border-line bg-surface p-4">
        <span className="mt-0.5 shrink-0 text-ink">{icon}</span>
        <div className="min-w-0">
          <h3 className="text-lg text-ink">{title}</h3>
          <div className="mt-1 space-y-2">{children}</div>
        </div>
      </article>
    </li>
  );
}

/** Every contact detail is from GET /settings/public; nothing about the shop is written here. */
export default async function ContactPage() {
  const s = await getSettings();
  const address = storeAddress(s);
  const icon = 'size-5';
  const hasAny = s.phone || s.whatsappNumber || s.email || address;

  return (
    <ContentPage
      title="Contact us"
      wide
      intro={
        <p>
          Questions about a product, whether it fits your car, or an order? We are happy to help.
        </p>
      }
    >
      {!hasAny ? (
        <p role="status" className="rounded-card border border-line bg-surface p-4">
          Our contact details could not be shown just now. Please try again in a moment.
        </p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {s.whatsappNumber && (
            <Card icon={<MessageCircle aria-hidden className={icon} />} title="WhatsApp">
              <p>The quickest way to reach us. Send a photo of your car or the part you need.</p>
              <a
                href={whatsappHref(s.whatsappNumber, `Hi ${s.storeName}, `)}
                rel="noopener noreferrer"
                target="_blank"
                className={buttonClasses({ variant: 'whatsapp' })}
              >
                <MessageCircle aria-hidden className="size-4" />
                Chat on WhatsApp
              </a>
            </Card>
          )}
          {s.phone && (
            <Card icon={<Phone aria-hidden className={icon} />} title="Call">
              <p>
                <a
                  href={telHref(s.phone)}
                  className="inline-flex min-h-11 items-center font-semibold text-ink tabular underline underline-offset-4"
                >
                  {formatPhone(s.phone)}
                </a>
                {s.altPhone && (
                  <>
                    <span aria-hidden> · </span>
                    <a
                      href={telHref(s.altPhone)}
                      className="inline-flex min-h-11 items-center font-semibold text-ink tabular underline underline-offset-4"
                    >
                      {formatPhone(s.altPhone)}
                    </a>
                  </>
                )}
              </p>
            </Card>
          )}
          {s.email && (
            <Card icon={<Mail aria-hidden className={icon} />} title="Email">
              <p>
                <a
                  href={`mailto:${s.email}`}
                  className="inline-flex min-h-11 items-center font-semibold break-all text-ink underline underline-offset-4"
                >
                  {s.email}
                </a>
              </p>
            </Card>
          )}
          {address && (
            <Card icon={<MapPin aria-hidden className={icon} />} title="Visit the shop">
              <p className="text-ink">{address}</p>
              {s.mapUrl && (
                <a
                  href={s.mapUrl}
                  rel="noopener noreferrer"
                  target="_blank"
                  className="inline-flex min-h-11 items-center font-semibold text-ink underline underline-offset-4"
                >
                  Open in Maps
                </a>
              )}
            </Card>
          )}
        </ul>
      )}

      {s.openingHours.length > 0 && (
        <Section id="hours" title="Opening hours">
          <div className="flex gap-3 rounded-card border border-line bg-surface p-4">
            <Clock aria-hidden className="mt-0.5 size-5 shrink-0 text-ink" />
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
              {s.openingHours.map((h) => (
                <div key={h.days} className="contents">
                  <dt className="font-medium text-ink">{h.days}</dt>
                  <dd className="tabular">{h.hours}</dd>
                </div>
              ))}
            </dl>
          </div>
        </Section>
      )}

      <Section id="help" title="Quick help">
        <ul>
          <li>
            Where is my order? See <Link href="/account/orders">My orders</Link>, or{' '}
            <Link href="/track-order">track an order</Link> with its number and your phone.
          </li>
          <li>
            Fees and times: <Link href="/delivery">Delivery and pickup</Link>.
          </li>
          <li>
            Something not right? <Link href="/returns">Returns and exchanges</Link>.
          </li>
        </ul>
      </Section>
    </ContentPage>
  );
}
