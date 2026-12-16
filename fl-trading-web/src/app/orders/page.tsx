import dynamic from 'next/dynamic';
import { PageLoader } from '@/components/PageLoader';

const OrdersClient = dynamic(() => import('./OrdersClient'), {
  loading: () => <PageLoader label="Loading My Orders..." />,
});

export default function MyOrdersPage() {
  return <OrdersClient />;
}
