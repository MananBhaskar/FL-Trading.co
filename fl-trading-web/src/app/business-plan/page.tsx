import dynamic from 'next/dynamic';
import { PageLoader } from '@/components/PageLoader';

const BusinessPlanClient = dynamic(() => import('./BusinessPlanClient'), {
  loading: () => <PageLoader label="Loading Business Plan..." />,
});

export default function MemberBusinessPlanPage() {
  return <BusinessPlanClient />;
}
