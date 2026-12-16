import dynamic from 'next/dynamic';
import { PageLoader } from '@/components/PageLoader';

const HomeClient = dynamic(() => import('./HomeClient'), {
  loading: () => <PageLoader label="Loading SS Healthcare..." />,
});

export default function HomePage() {
  return <HomeClient />;
}
