import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { OrderReceived } from '@/components/orders/order-received';
import { Container } from '@/components/ui/container';
import { getSettings } from '@/lib/api/settings';
import { ORDER_NUMBER } from '@/lib/orders';

export const metadata: Metadata = { title: 'Your order', robots: { index: false, follow: false } };

export default async function OrderReceivedPage({
  params,
}: {
  params: Promise<{ number: string }>;
}) {
  const { number } = await params;
  const orderNumber = decodeURIComponent(number).toUpperCase();
  if (!ORDER_NUMBER.test(orderNumber)) notFound();
  const settings = await getSettings();
  return (
    <Container className="py-5 md:py-8">
      <OrderReceived orderNumber={orderNumber} whatsappNumber={settings.whatsappNumber} />
    </Container>
  );
}
