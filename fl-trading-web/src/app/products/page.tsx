import dynamic from 'next/dynamic';
import { PageLoader } from '@/components/PageLoader';

const ShopClient = dynamic(() => import('../shop/ShopClient'), {
  loading: () => <PageLoader label="Loading Products..." />,
});

export default function MemberProductsPage() {
  return <ShopClient />;
}
