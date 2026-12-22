import type { Metadata } from 'next';

import { CartView } from '@/components/cart/cart-view';
import { Container } from '@/components/ui/container';

export const metadata: Metadata = { title: 'Your cart', robots: { index: false, follow: false } };

export default function CartPage() {
  return (
    <Container className="py-5 md:py-8">
      <CartView />
    </Container>
  );
}
