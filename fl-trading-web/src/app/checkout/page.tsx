import dynamic from 'next/dynamic';
import { PageLoader } from '@/components/PageLoader';

const CheckoutClient = dynamic(() => import('./CheckoutClient'), {
  loading: () => <PageLoader label="Loading Checkout..." />,
});

export default function CheckoutPage() {
  return <CheckoutClient />;
}
