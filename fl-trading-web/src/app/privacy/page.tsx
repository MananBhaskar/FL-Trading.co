import dynamic from 'next/dynamic';
import { PageLoader } from '@/components/PageLoader';

const PrivacyClient = dynamic(() => import('./PrivacyClient'), {
  loading: () => <PageLoader label="Loading Privacy Policy..." />,
});

export default function PrivacyPage() {
  return <PrivacyClient />;
}
