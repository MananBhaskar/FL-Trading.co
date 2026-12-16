import dynamic from 'next/dynamic';
import { PageLoader } from '@/components/PageLoader';

const MyEarningsClient = dynamic(() => import('./MyEarningsClient'), {
  loading: () => <PageLoader label="Loading Earnings Ledger..." />,
});

export default function MyEarningsPage() {
  return <MyEarningsClient />;
}
