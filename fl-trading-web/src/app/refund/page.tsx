import dynamic from 'next/dynamic';
import { PageLoader } from '@/components/PageLoader';

const RefundClient = dynamic(() => import('./RefundClient'), {
  loading: () => <PageLoader label="Loading Refund Policy..." />,
});

export default function RefundPage() {
  return <RefundClient />;
}
