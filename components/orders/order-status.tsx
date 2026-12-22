import { Badge } from '@/components/ui/badge';
import type { OrderStatus, PaymentStatus, TimelineEntryDto } from '@/lib/api/types';
import { cn } from '@/lib/cn';
import { formatDateTime } from '@/lib/format';
import { ORDER_STATUS_LABEL, PAYMENT_STATUS_LABEL } from '@/lib/orders';

export function OrderBadges({ status, payment }: { status: OrderStatus; payment: PaymentStatus }) {
  const ended = status === 'CANCELLED' || status === 'REFUNDED';
  return (
    <span className="inline-flex flex-wrap gap-1.5">
      <Badge tone={status === 'DELIVERED' ? 'success' : ended ? 'neutral' : 'dark'}>
        {ORDER_STATUS_LABEL[status]}
      </Badge>
      {!ended && (
        <Badge tone={payment === 'PAID' ? 'success' : 'warning'}>
          {PAYMENT_STATUS_LABEL[payment]}
        </Badge>
      )}
    </span>
  );
}

/** What happened to the order, newest last, as the API recorded it. */
export function OrderTimeline({ entries }: { entries: TimelineEntryDto[] }) {
  if (entries.length === 0) return null;
  return (
    <section
      aria-labelledby="order-timeline"
      className="rounded-card border border-line bg-surface p-4"
    >
      <h2 id="order-timeline" className="text-xl">
        Progress
      </h2>
      <ol className="mt-3 space-y-0">
        {entries.map((e, i) => {
          const last = i === entries.length - 1;
          return (
            <li key={`${e.status}-${e.at}`} className="relative flex gap-3 pb-4 last:pb-0">
              {!last && (
                <span aria-hidden className="absolute top-4 left-[7px] h-full w-0.5 bg-line" />
              )}
              <span
                aria-hidden
                className={cn(
                  'relative mt-1 size-4 shrink-0 rounded-full border-2',
                  last ? 'border-accent bg-accent' : 'border-ink-3 bg-surface',
                )}
              />
              <div className="text-sm">
                <p className="font-semibold text-ink">{ORDER_STATUS_LABEL[e.status]}</p>
                <p className="text-ink-2">{formatDateTime(e.at)}</p>
                {e.note && <p className="text-ink-2">{e.note}</p>}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
