import dynamic from 'next/dynamic';
import { PageLoader } from '@/components/PageLoader';

const HomeClient = dynamic(() => import('./HomeClient'), {
  loading: () => <PageLoader label="Loading FL Trading.co..." />,
});

export default function HomePage() {
  return <HomeClient />;
}
