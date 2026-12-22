import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { AccountOrder } from '@/components/account/account-order';
import { getSettings } from '@/lib/api/settings';
import { ORDER_NUMBER } from '@/lib/orders';

type Props = { params: Promise<{ number: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: `Order ${decodeURIComponent((await params).number).toUpperCase()}` };
}

/** The path the order emails and notifications link to (backend LINK_PATHS.accountOrders). */
export default async function AccountOrderPage({ params }: Props) {
  const orderNumber = decodeURIComponent((await params).number).toUpperCase();
  if (!ORDER_NUMBER.test(orderNumber)) notFound();
  const settings = await getSettings();
  return <AccountOrder orderNumber={orderNumber} whatsappNumber={settings.whatsappNumber} />;
}
