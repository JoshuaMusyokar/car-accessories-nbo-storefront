import { Store, Truck } from 'lucide-react';

import type { PublicSettingsDto, ZoneDto } from '@/lib/api/types';
import { formatKsh } from '@/lib/format';
import { deliveryDays, headlineZone } from '@/lib/product';

/** Delivery and pickup from the zones and settings; every fee and day count is the API's. */
export function DeliveryInfo({
  zones,
  settings,
}: {
  zones: ZoneDto[];
  settings: Pick<PublicSettingsDto, 'freeDeliveryThreshold' | 'pickupEnabled' | 'pickupAddress'>;
}) {
  const first = headlineZone(zones);
  if (!first && !settings.pickupEnabled) return null;

  return (
    <div className="rounded-card border border-line bg-surface text-sm">
      {first && (
        <div className="flex gap-3 p-3">
          <Truck aria-hidden className="mt-0.5 size-5 shrink-0 text-ink-2" />
          <div className="min-w-0 flex-1">
            <p className="text-ink">
              <span className="font-semibold">Delivery to {first.name}:</span>{' '}
              {deliveryDays(first.estimatedDaysMin, first.estimatedDaysMax).toLowerCase()},{' '}
              {formatKsh(first.fee)}
            </p>
            {settings.freeDeliveryThreshold != null && (
              <p className="mt-0.5 text-ink-2">
                Free delivery on orders over {formatKsh(settings.freeDeliveryThreshold)}
              </p>
            )}
            {zones.length > 1 && (
              <details className="group mt-1">
                <summary className="inline-flex min-h-11 cursor-pointer items-center font-semibold text-ink underline underline-offset-4">
                  Delivery to other areas
                </summary>
                <table className="mt-1 w-full text-left">
                  <caption className="sr-only">Delivery fees and times by area</caption>
                  <thead className="text-xs text-ink-3">
                    <tr>
                      <th scope="col" className="py-1 font-medium">
                        Area
                      </th>
                      <th scope="col" className="py-1 font-medium">
                        Time
                      </th>
                      <th scope="col" className="py-1 text-right font-medium">
                        Fee
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {zones.map((z) => (
                      <tr key={z.id}>
                        <th scope="row" className="py-1.5 pr-2 font-normal text-ink">
                          {z.name}
                        </th>
                        <td className="py-1.5 pr-2 text-ink-2">
                          {deliveryDays(z.estimatedDaysMin, z.estimatedDaysMax)}
                        </td>
                        <td className="py-1.5 text-right text-ink tabular">{formatKsh(z.fee)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </details>
            )}
          </div>
        </div>
      )}
      {settings.pickupEnabled && (
        <div className="flex gap-3 border-t border-line p-3 first:border-t-0">
          <Store aria-hidden className="mt-0.5 size-5 shrink-0 text-ink-2" />
          <p className="text-ink">
            <span className="font-semibold">Free pickup</span>
            {settings.pickupAddress ? ` at ${settings.pickupAddress}` : ' from the shop'}
          </p>
        </div>
      )}
    </div>
  );
}
