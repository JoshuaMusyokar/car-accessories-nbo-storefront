import type { Metadata } from 'next';
import Link from 'next/link';

import { ContentPage, Section } from '@/components/content/content-page';
import { PolicyContact } from '@/components/content/policy-contact';
import { getSettings } from '@/lib/api/settings';
import { POLICY_UPDATED } from '@/lib/policies';

export const revalidate = 600;

export const metadata: Metadata = {
  title: 'Terms of sale',
  description: 'How ordering, prices, payment, delivery and accounts work on our shop.',
  alternates: { canonical: '/terms' },
};

export default async function TermsPage() {
  const s = await getSettings();
  return (
    <ContentPage
      title="Terms of sale"
      updated={POLICY_UPDATED}
      intro={
        <p>
          These terms apply when you buy from {s.storeName} through this website. Please read them
          with our <Link href="/delivery">delivery</Link>, <Link href="/returns">returns</Link> and{' '}
          <Link href="/privacy">privacy</Link> pages.
        </p>
      }
    >
      <Section id="orders" title="Orders">
        <p>
          When you place an order we send you an order number. We then confirm the order with you by
          phone or WhatsApp. A contract is formed once we confirm your order. We may decline an
          order, for example if an item is no longer available or a price was shown in error; if you
          have already paid, we refund you in full.
        </p>
      </Section>

      <Section id="prices" title="Prices">
        <p>
          Prices are in Kenya shillings (KES). The delivery fee and any discount are shown at
          checkout before you place your order, and the total you see then is the total you pay.
          Sale prices apply only for the dates shown.
        </p>
      </Section>

      <Section id="payment" title="Payment">
        <p>
          We do not take payment on this website. Checkout and your order confirmation show how to
          pay. Your order is prepared once we have confirmed your payment
          {s.pickupEnabled ? ', or as agreed for pickup at the shop' : ''}.
        </p>
      </Section>

      <Section id="delivery" title="Delivery and pickup">
        <p>
          Delivery times are estimates and start once your order is confirmed and paid. Please make
          sure someone can receive the order at the address and phone number you give. Risk in the
          goods passes to you when they are delivered or collected.
        </p>
      </Section>

      <Section id="cancel" title="Cancelling">
        <p>
          You can cancel an unpaid order before it is prepared, in{' '}
          <Link href="/account/orders">My orders</Link> or by contacting us. Returns after delivery
          follow our <Link href="/returns">returns policy</Link>.
        </p>
      </Section>

      <Section id="fitment" title="Fitment and installation">
        <p>
          We list which cars each item fits based on the manufacturer&rsquo;s information and our
          experience. If you are unsure, ask us before ordering. Follow the instructions supplied
          with each product; we are not responsible for damage caused by incorrect fitting.
        </p>
      </Section>

      <Section id="accounts" title="Accounts and reviews">
        <ul>
          <li>
            Keep your password private; you are responsible for orders placed with your account.
          </li>
          <li>
            Reviews must be honest and about the product. We check reviews before they are shown and
            may decline ones that are offensive, off-topic or contain personal details.
          </li>
        </ul>
      </Section>

      <Section id="law" title="The law">
        <p>
          These terms are governed by the laws of Kenya. Nothing in them limits your rights under
          the Consumer Protection Act, 2012.
        </p>
      </Section>

      <Section id="contact" title="Questions">
        <p>
          <PolicyContact settings={s} />.
        </p>
      </Section>
    </ContentPage>
  );
}
