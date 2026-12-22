import type { Metadata } from 'next';

import { CheckoutView } from '@/components/checkout/checkout-view';
import { Container } from '@/components/ui/container';
import { getSettings } from '@/lib/api/settings';

export const metadata: Metadata = { title: 'Checkout', robots: { index: false, follow: false } };

export default async function CheckoutPage() {
  const settings = await getSettings();
  return (
    <Container className="py-5 md:py-8">
      <CheckoutView whatsappNumber={settings.whatsappNumber} />
    </Container>
  );
}
