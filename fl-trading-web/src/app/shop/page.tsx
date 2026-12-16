import dynamic from 'next/dynamic';
import { PageLoader } from '@/components/PageLoader';

const ShopClient = dynamic(() => import('./ShopClient'), {
  loading: () => <PageLoader label="Loading Storefront..." />,
});

export default function ShopPage() {
  return <ShopClient />;
}
