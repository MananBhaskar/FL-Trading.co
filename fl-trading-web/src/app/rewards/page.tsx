import dynamic from 'next/dynamic';
import { PageLoader } from '@/components/PageLoader';

const RewardsClient = dynamic(() => import('./RewardsClient'), {
  loading: () => <PageLoader label="Loading Fast-Track Rewards..." />,
});

export default function RewardsPage() {
  return <RewardsClient />;
}
