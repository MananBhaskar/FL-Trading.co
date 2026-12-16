import dynamic from 'next/dynamic';
import { PageLoader } from '@/components/PageLoader';

const CartClient = dynamic(() => import('./CartClient'), {
  loading: () => <PageLoader label="Loading Shopping Cart..." />,
});

export default function CartPage() {
  return <CartClient />;
}
