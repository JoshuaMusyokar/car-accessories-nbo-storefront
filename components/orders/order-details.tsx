import { MapPin, Store } from 'lucide-react';
import Link from 'next/link';

import { PaymentInstructions } from '@/components/checkout/review-step';
import type { OrderDto } from '@/lib/api/types';
import { formatDate, formatDateTime, formatKsh, formatPhone, telHref } from '@/lib/format';
import { deliveryDays } from '@/lib/product';

import { OrderBadges } from './order-status';

/** An order as the API returned it: lines, totals, delivery and how to pay. */
export function OrderDetails({ order }: { order: OrderDto }) {
  const address = order.deliveryAddress;
  const d = order.delivery;
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <OrderBadges status={order.status} payment={order.paymentStatus} />
        <span className="text-ink-2">Placed {formatDateTime(order.placedAt)}</span>
      </div>

      {order.paymentStatus === 'UNPAID' && order.status !== 'CANCELLED' && (
        <PaymentInstructions text={order.paymentInstructions} />
      )}

      <section
        aria-labelledby="order-items"
        className="rounded-card border border-line bg-surface p-4"
      >
        <h2 id="order-items" className="text-xl">
          Items ({order.itemCount})
        </h2>
        <ul className="mt-2 divide-y divide-line">
          {order.items.map((item, i) => (
            <li key={`${item.sku}-${i}`} className="flex gap-3 py-2.5">
              <div className="relative size-14 shrink-0 overflow-hidden rounded-btn bg-surface-2">
                {item.imageUrl && (
                  // eslint-disable-next-line @next/next/no-img-element -- a stored 400 px thumbnail from the order; no srcset to choose from
                  <img
                    src={item.imageUrl}
                    alt=""
                    loading="lazy"
                    className="size-full object-contain p-1"
                  />
                )}
              </div>
              <div className="min-w-0 flex-1 text-sm">
                {item.slug ? (
                  <Link
                    href={`/p/${item.slug}`}
                    className="-my-3 line-clamp-2 py-3 font-medium text-ink hover:underline"
                  >
                    {item.name}
                  </Link>
                ) : (
                  <p className="line-clamp-2 font-medium text-ink">{item.name}</p>
                )}
                <p className="text-ink-2 tabular">
                  {item.quantity} × {formatKsh(item.unitPrice)}
                </p>
              </div>
              <p className="shrink-0 text-sm font-semibold text-ink tabular">
                {formatKsh(item.subtotal)}
              </p>
            </li>
          ))}
        </ul>
        <dl className="mt-2 space-y-2 border-t border-line pt-3 text-sm">
          <div className="flex justify-between gap-3">
            <dt className="text-ink-2">Subtotal</dt>
            <dd className="tabular">{formatKsh(order.subtotal)}</dd>
          </div>
          {order.discountTotal > 0 && (
            <div className="flex justify-between gap-3">
              <dt className="text-ink-2">
                Discount{order.couponCode ? ` (${order.couponCode})` : ''}
              </dt>
              <dd className="font-medium text-success tabular">
                −{formatKsh(order.discountTotal)}
              </dd>
            </div>
          )}
          <div className="flex justify-between gap-3">
            <dt className="text-ink-2">
              {order.deliveryMethod === 'PICKUP' ? 'Pickup' : 'Delivery'}
            </dt>
            <dd className="tabular">
              {order.deliveryFee === 0 ? 'Free' : formatKsh(order.deliveryFee)}
            </dd>
          </div>
          <div className="flex justify-between gap-3 border-t border-line pt-2 text-base">
            <dt className="font-semibold">Total</dt>
            <dd className="font-bold tabular">{formatKsh(order.total)}</dd>
          </div>
        </dl>
      </section>

      <div className="grid gap-4 md:grid-cols-2">
        <section
          aria-labelledby="order-delivery"
          className="rounded-card border border-line bg-surface p-4 text-sm"
        >
          <h2 id="order-delivery" className="flex items-center gap-2 text-xl">
            {order.deliveryMethod === 'PICKUP' ? (
              <Store aria-hidden className="size-5" />
            ) : (
              <MapPin aria-hidden className="size-5" />
            )}
            {order.deliveryMethod === 'PICKUP' ? 'Pickup' : 'Delivery'}
          </h2>
          {address ? (
            <address className="mt-2 text-ink-2 not-italic">
              <span className="block font-medium text-ink">{address.recipientName}</span>
              {[address.street, address.area, address.town, address.county]
                .filter(Boolean)
                .join(', ')}
              {address.landmark && <span className="block">Landmark: {address.landmark}</span>}
              <span className="block">{formatPhone(address.phone)}</span>
            </address>
          ) : (
            <p className="mt-2 text-ink-2">We will call you when your order is ready to collect.</p>
          )}
          {d && order.deliveryMethod === 'DELIVERY' && (
            <p className="mt-2 text-ink">
              {d.zoneName && <span>{d.zoneName}. </span>}
              {d.estimatedDeliveryDate
                ? `Expected by ${formatDate(d.estimatedDeliveryDate)}`
                : d.estimatedDaysMin != null && d.estimatedDaysMax != null
                  ? `Usually ${deliveryDays(d.estimatedDaysMin, d.estimatedDaysMax).toLowerCase()}`
                  : null}
            </p>
          )}
          {d && (d.courierName || d.trackingReference || d.riderName) && (
            <dl className="mt-2 space-y-0.5 text-ink-2">
              {d.courierName && (
                <div>
                  <dt className="inline">Courier: </dt>
                  <dd className="inline text-ink">{d.courierName}</dd>
                </div>
              )}
              {d.trackingReference && (
                <div>
                  <dt className="inline">Tracking reference: </dt>
                  <dd className="inline text-ink">{d.trackingReference}</dd>
                </div>
              )}
              {d.riderName && (
                <div>
                  <dt className="inline">Rider: </dt>
                  <dd className="inline text-ink">
                    {d.riderName}
                    {d.riderPhone && (
                      <>
                        {' · '}
                        <a href={telHref(d.riderPhone)} className="underline underline-offset-4">
                          {formatPhone(d.riderPhone)}
                        </a>
                      </>
                    )}
                  </dd>
                </div>
              )}
            </dl>
          )}
        </section>
        <section
          aria-labelledby="order-contact"
          className="rounded-card border border-line bg-surface p-4 text-sm"
        >
          <h2 id="order-contact" className="text-xl">
            Contact
          </h2>
          <p className="mt-2 text-ink">{order.customer.name}</p>
          <p className="text-ink-2">{formatPhone(order.customer.phone)}</p>
          <p className="[overflow-wrap:anywhere] text-ink-2">{order.customer.email}</p>
          {order.customerNotes && (
            <p className="mt-2 text-ink-2">
              <span className="font-medium text-ink">Notes:</span> {order.customerNotes}
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
