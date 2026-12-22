import { Clock, MapPin, Store, Truck } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';

import { ContentPage, Section } from '@/components/content/content-page';
import { buttonClasses } from '@/components/ui/button';
import { getZones } from '@/lib/api/product';
import { getSettings } from '@/lib/api/settings';
import { formatKsh, whatsappHref } from '@/lib/format';
import { deliveryDays } from '@/lib/product';

export const revalidate = 600;

export const metadata: Metadata = {
  title: 'Delivery and pickup',
  description: 'Delivery areas, fees and times across Nairobi and Kenya, and pickup from our shop.',
  alternates: { canonical: '/delivery' },
};

/** Every fee, area and day count comes from GET /delivery/zones and the store settings. */
export default async function DeliveryPage() {
  const [settings, zones] = await Promise.all([getSettings(), getZones()]);
  const ask = settings.whatsappNumber
    ? whatsappHref(settings.whatsappNumber, 'Hi, do you deliver to ')
    : null;

  return (
    <ContentPage
      title="Delivery and pickup"
      wide
      intro={
        <p>
          We deliver across Nairobi and to the rest of Kenya. The fee and time depend on where you
          are; checkout shows the exact amount before you place your order.
        </p>
      }
    >
      <Section id="areas" title="Delivery areas">
        {settings.freeDeliveryThreshold != null && (
          <p className="rounded-card border border-accent/40 bg-accent/5 p-3 text-ink">
            <strong>Free delivery</strong> on orders over{' '}
            {formatKsh(settings.freeDeliveryThreshold)}.
          </p>
        )}
        {zones.length === 0 ? (
          <div role="status" className="rounded-card border border-line bg-surface p-4">
            <p className="text-ink">The delivery areas could not be shown just now.</p>
            <p className="mt-1">
              Tell us where you are and we will give you the fee and time.{' '}
              {ask ? (
                <a href={ask} rel="noopener noreferrer" target="_blank">
                  Ask on WhatsApp
                </a>
              ) : (
                <Link href="/contact">Contact us</Link>
              )}
            </p>
          </div>
        ) : (
          <ul className="!list-none !space-y-3 !pl-0 sm:grid sm:grid-cols-2 sm:gap-3 sm:!space-y-0">
            {zones.map((z) => (
              <li key={z.id} className="!pl-0">
                <article
                  aria-labelledby={`zone-${z.id}`}
                  className="h-full rounded-card border border-line bg-surface p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <h3 id={`zone-${z.id}`} className="text-lg text-ink">
                      {z.name}
                    </h3>
                    <p className="shrink-0 text-lg font-semibold whitespace-nowrap text-ink tabular">
                      {z.fee === 0 ? 'Free' : formatKsh(z.fee)}
                    </p>
                  </div>
                  <p className="mt-1 flex items-center gap-1.5 text-sm">
                    <Clock aria-hidden className="size-4 shrink-0" />
                    {deliveryDays(z.estimatedDaysMin, z.estimatedDaysMax)}
                  </p>
                  {z.towns.length > 0 && (
                    <p className="mt-1 flex items-start gap-1.5 text-sm">
                      <MapPin aria-hidden className="mt-0.5 size-4 shrink-0" />
                      <span>
                        <span className="sr-only">Covers: </span>
                        {z.towns.join(', ')}
                      </span>
                    </p>
                  )}
                  {z.description && <p className="mt-2 text-sm">{z.description}</p>}
                  {z.freeDeliveryThreshold != null && (
                    <p className="mt-2 text-sm font-medium text-ink">
                      Free in this area on orders over {formatKsh(z.freeDeliveryThreshold)}
                    </p>
                  )}
                </article>
              </li>
            ))}
          </ul>
        )}
        <p className="text-sm">
          Times count from when your order is confirmed and paid. Sundays and public holidays may
          add a day.
        </p>
      </Section>

      {settings.pickupEnabled && (
        <Section id="pickup" title="Pick up at the shop">
          <div className="flex gap-3 rounded-card border border-line bg-surface p-4">
            <Store aria-hidden className="mt-0.5 size-5 shrink-0 text-ink" />
            <div>
              <p className="text-ink">
                Free. Choose <strong>Pick up at the shop</strong> at checkout and we will let you
                know when your order is ready.
              </p>
              {settings.pickupAddress && <p className="mt-1">{settings.pickupAddress}</p>}
              {settings.openingHours.length > 0 && (
                <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 text-sm">
                  {settings.openingHours.map((h) => (
                    <div key={h.days} className="contents">
                      <dt className="text-ink">{h.days}</dt>
                      <dd className="tabular">{h.hours}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
          </div>
        </Section>
      )}

      <Section id="how" title="How it works">
        <ul>
          <li>Place your order and choose delivery or pickup.</li>
          <li>We confirm your order by phone or WhatsApp.</li>
          {settings.paymentInstructions && <li>Pay as shown below; we confirm your payment.</li>}
          <li>
            Your order is packed and handed to our rider or courier. You will get the rider&rsquo;s
            number or the courier&rsquo;s tracking reference.
          </li>
          <li>
            Follow it under <Link href="/account/orders">My orders</Link>, or with{' '}
            <Link href="/track-order">order tracking</Link> if you checked out as a guest.
          </li>
        </ul>
      </Section>

      {settings.paymentInstructions && (
        <Section id="pay" title="How to pay">
          <p className="rounded-card border border-line bg-surface p-4 whitespace-pre-line text-ink">
            {settings.paymentInstructions}
          </p>
        </Section>
      )}

      <div className="flex flex-wrap gap-3">
        <Link href="/shop" className={buttonClasses()}>
          <Truck aria-hidden className="size-4" />
          Start shopping
        </Link>
        <Link href="/contact" className={buttonClasses({ variant: 'secondary' })}>
          Questions? Contact us
        </Link>
      </div>
    </ContentPage>
  );
}
