import type { Metadata } from 'next';
import Link from 'next/link';

import { ContentPage, Section } from '@/components/content/content-page';
import { PolicyContact } from '@/components/content/policy-contact';
import { getSettings } from '@/lib/api/settings';
import { POLICY_UPDATED } from '@/lib/policies';

export const revalidate = 600;

export const metadata: Metadata = {
  title: 'Privacy policy',
  description: 'What personal information we collect, why, who sees it and your rights.',
  alternates: { canonical: '/privacy' },
};

export default async function PrivacyPage() {
  const s = await getSettings();
  return (
    <ContentPage
      title="Privacy policy"
      updated={POLICY_UPDATED}
      intro={
        <p>
          {s.storeName} collects only the information needed to sell and deliver your order and to
          look after your account. We handle it in line with the Data Protection Act, 2019.
        </p>
      }
    >
      <Section id="collect" title="What we collect">
        <ul>
          <li>
            <strong>Contact details:</strong> your name, phone number and email, when you order or
            create an account.
          </li>
          <li>
            <strong>Delivery details:</strong> the addresses and notes you give for delivery.
          </li>
          <li>
            <strong>Orders:</strong> what you bought, totals, delivery and payment status.
          </li>
          <li>
            <strong>Your account:</strong> saved addresses, wishlist, reviews and notifications.
            Passwords are stored only in scrambled (hashed) form; we cannot read them.
          </li>
          <li>
            <strong>Sign-in details:</strong> the IP address and browser type of each device you
            sign in on, so we can protect your account and sign out other devices when you change
            your password.
          </li>
        </ul>
        <p>
          We do not take card or mobile-money details on this website. You pay as shown at checkout,
          and our staff confirm the payment.
        </p>
      </Section>

      <Section id="use" title="How we use it">
        <ul>
          <li>To confirm, prepare and deliver your order, and to contact you about it.</li>
          <li>To run your account and send the emails you need, such as order updates.</li>
          <li>To answer your questions, returns and complaints.</li>
          <li>To keep records the law requires, such as tax and accounting records.</li>
          <li>To protect the site and our customers from fraud and abuse.</li>
        </ul>
        <p>We do not sell your information, and we do not use it for advertising profiles.</p>
      </Section>

      <Section id="share" title="Who we share it with">
        <ul>
          <li>
            Our riders or couriers receive your name, phone number and delivery address to deliver
            your order.
          </li>
          <li>
            Service providers who host the site or send our emails process data for us only, under
            our instructions.
          </li>
          <li>Authorities, where the law requires it.</li>
        </ul>
      </Section>

      <Section id="browser" title="Cookies and storage on your device">
        <ul>
          <li>
            <strong>Sign-in cookie:</strong> keeps you signed in. It cannot be read by scripts on
            the page.
          </li>
          <li>
            <strong>Cart:</strong> a random code that remembers your cart if you are not signed in.
          </li>
          <li>
            <strong>My car:</strong> the car you chose, so we can show parts that fit it.
          </li>
          <li>
            <strong>Checkout:</strong> a temporary code, for that browser tab only, that stops an
            order being placed twice.
          </li>
        </ul>
        <p>
          These are needed for the shop to work. We do not use advertising or tracking cookies. Your
          contact details are not stored in your browser.
        </p>
      </Section>

      <Section id="keep" title="How long we keep it">
        <p>
          We keep order records for as long as tax and accounting law requires. Account details are
          kept while your account is open; ask us to close it and we will delete what we do not have
          to keep.
        </p>
      </Section>

      <Section id="rights" title="Your rights">
        <p>You can ask us to:</p>
        <ul>
          <li>tell you what information we hold about you and give you a copy;</li>
          <li>
            correct it (you can change your details yourself in{' '}
            <Link href="/account/settings">account settings</Link>);
          </li>
          <li>delete it, or stop using it for a purpose you object to.</li>
        </ul>
        <p>
          To do so, <PolicyContact settings={s} />. If you are unhappy with our answer, you can
          complain to the Office of the Data Protection Commissioner.
        </p>
      </Section>

      <Section id="security" title="Keeping it safe">
        <p>
          The site uses encrypted connections (HTTPS), passwords are hashed, and only staff who need
          your information to handle your order can see it.
        </p>
      </Section>

      <Section id="changes" title="Changes">
        <p>
          If we change this policy we will update the date at the top of this page. Important
          changes will also be shown on the site.
        </p>
      </Section>
    </ContentPage>
  );
}
