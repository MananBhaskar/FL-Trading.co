import dynamic from 'next/dynamic';
import { PageLoader } from '@/components/PageLoader';

const PlanClient = dynamic(() => import('./PlanClient'), {
  loading: () => <PageLoader label="Loading Opportunity Plan..." />,
});

export default function BusinessPlanPage() {
  return <PlanClient />;
}
