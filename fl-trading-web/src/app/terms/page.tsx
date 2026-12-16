import dynamic from 'next/dynamic';
import { PageLoader } from '@/components/PageLoader';

const TermsClient = dynamic(() => import('./TermsClient'), {
  loading: () => <PageLoader label="Loading Terms & Conditions..." />,
});

export default function TermsPage() {
  return <TermsClient />;
}
