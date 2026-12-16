import dynamic from 'next/dynamic';
import { PageLoader } from '@/components/PageLoader';

const RanksRewardsClient = dynamic(
  () => import('@/app/ranks-rewards/RanksRewardsClient'),
  { loading: () => <PageLoader label="Loading Leadership Tours..." /> }
);

export default function ToursPage() {
  return <RanksRewardsClient defaultTab="tours" />;
}
