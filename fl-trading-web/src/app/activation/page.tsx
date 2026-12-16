import dynamic from 'next/dynamic';
import { PageLoader } from '@/components/PageLoader';

const ActivationClient = dynamic(() => import('./ActivationClient'), {
  loading: () => <PageLoader label="Loading Account Activation..." />,
});

export default function ActivationPage() {
  return <ActivationClient />;
}
