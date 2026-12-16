import dynamic from 'next/dynamic';
import { PageLoader } from '@/components/PageLoader';

const RanksRewardsClient = dynamic(() => import('./RanksRewardsClient'), {
  loading: () => <PageLoader label="Loading Ranks & Rewards..." />,
});

export default function RanksRewardsPage() {
  return <RanksRewardsClient />;
}
