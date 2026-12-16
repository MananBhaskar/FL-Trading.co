import dynamic from 'next/dynamic';
import { PageLoader } from '@/components/PageLoader';

const DashboardClient = dynamic(() => import('./DashboardClient'), {
  loading: () => <PageLoader label="Loading Associate Dashboard..." />,
});

export default function DashboardPage() {
  return <DashboardClient />;
}
