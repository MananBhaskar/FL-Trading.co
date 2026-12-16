import dynamic from 'next/dynamic';
import { PageLoader } from '@/components/PageLoader';

const OrderSuccessClient = dynamic(() => import('./OrderSuccessClient'), {
  loading: () => <PageLoader label="Loading Order Confirmation..." />,
});

export default function OrderSuccessPage() {
  return <OrderSuccessClient />;
}
