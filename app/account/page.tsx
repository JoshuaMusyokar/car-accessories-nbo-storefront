import { AccountOverview } from '@/components/account/account-overview';

type Props = { searchParams: Promise<{ welcome?: string }> };

export default async function AccountPage({ searchParams }: Props) {
  return <AccountOverview welcome={(await searchParams).welcome === '1'} />;
}
