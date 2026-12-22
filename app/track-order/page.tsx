import type { Metadata } from 'next';

import { TrackOrder } from '@/components/orders/track-order';
import { Container } from '@/components/ui/container';
import { ORDER_NUMBER } from '@/lib/orders';

export const metadata: Metadata = {
  title: 'Track your order',
  description: 'Check the status of your order with its number and your phone number.',
  robots: { index: false, follow: true },
};

type Props = { searchParams: Promise<{ number?: string | string[] }> };

/** The path guest order emails link to (backend LINK_PATHS.trackOrder), with ?number=. */
export default async function TrackOrderPage({ searchParams }: Props) {
  const raw = (await searchParams).number;
  const number =
    typeof raw === 'string' && ORDER_NUMBER.test(raw.trim()) ? raw.trim().toUpperCase() : '';
  return (
    <Container className="py-5 md:py-8">
      <TrackOrder initialNumber={number} />
    </Container>
  );
}
