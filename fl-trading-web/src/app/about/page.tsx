import dynamic from 'next/dynamic';
import { PageLoader } from '@/components/PageLoader';

const AboutClient = dynamic(() => import('./AboutClient'), {
  loading: () => <PageLoader label="Loading About Us..." />,
});

export default function AboutPage() {
  return <AboutClient />;
}
