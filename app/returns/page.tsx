import type { Metadata } from 'next';
import Link from 'next/link';

import { ContentPage, Section } from '@/components/content/content-page';
import { PolicyContact } from '@/components/content/policy-contact';
import { getSettings } from '@/lib/api/settings';
import { POLICY_UPDATED, RETURN_DAYS } from '@/lib/policies';

export const revalidate = 600;

export const metadata: Metadata = {
  title: 'Returns and exchanges',
  description: `Return unused items within ${RETURN_DAYS} days, and what happens if something is faulty or does not fit.`,
  alternates: { canonical: '/returns' },
};

export default async function ReturnsPage() {
  const s = await getSettings();
  return (
    <ContentPage
      title="Returns and exchanges"
      updated={POLICY_UPDATED}
      intro={
        <p>
          We want every accessory to fit and work as it should. If it does not, here is how we put
          it right.
        </p>
      }
    >
      <Section id="change-of-mind" title="Changed your mind">
        <p>
          You can return an item within <strong>{RETURN_DAYS} days</strong> of delivery or pickup
          for an exchange or a refund, as long as it is:
        </p>
        <ul>
          <li>unused and not fitted to a car;</li>
          <li>in its original packaging, with all parts, manuals and labels;</li>
          <li>returned with your order number.</li>
        </ul>
        <p>For a change of mind, the cost of sending the item back is yours.</p>
      </Section>

      <Section id="faulty" title="Faulty, damaged or wrong items">
        <p>
          If an item arrives damaged, is not what you ordered, or stops working because of a fault,
          tell us as soon as you can, ideally the day it arrives, with your order number and a photo
          or short video. We will repair, replace or refund it, and we cover any delivery costs.
        </p>
        <p>
          Where a product page states a warranty, faults within the warranty period are handled the
          same way.
        </p>
      </Section>

      <Section id="fit" title="If it does not fit your car">
        <p>
          Product pages show which cars an item fits. If we listed an item as fitting your car (or
          confirmed it for you) and it does not, we will exchange or refund it and cover delivery
          both ways. Please check the fit before cutting, drilling or wiring anything.
        </p>
      </Section>

      <Section id="exceptions" title="What we cannot take back">
        <ul>
          <li>Items that have been fitted, installed, wired in or used, unless they are faulty.</li>
          <li>Items cut to size or made to order for you.</li>
          <li>Damage caused by incorrect fitting or accidents.</li>
        </ul>
      </Section>

      <Section id="how" title="How to return an item">
        <ul>
          <li>
            <PolicyContact settings={s} /> with your order number and the reason for the return.
          </li>
          <li>
            We will tell you whether to bring it to the shop or arrange a collection with our rider.
          </li>
          <li>
            Once we have received and checked the item, we exchange it or refund you by the same
            method you paid with. We will tell you when the refund is sent.
          </li>
        </ul>
      </Section>

      <Section id="cancel" title="Cancelling an order">
        <p>
          You can cancel an order yourself while it is unpaid and not yet being prepared: open it in{' '}
          <Link href="/account/orders">My orders</Link> and choose <strong>Cancel order</strong>.
          After that, or if you checked out as a guest, contact us and we will help.
        </p>
      </Section>

      <Section id="rights" title="Your rights">
        <p>
          This policy is in addition to your rights under the Consumer Protection Act, 2012 and
          other Kenyan law. Nothing here takes those rights away.
        </p>
      </Section>
    </ContentPage>
  );
}
