import dynamic from 'next/dynamic';
import { PageLoader } from '@/components/PageLoader';

const ContactClient = dynamic(() => import('./ContactClient'), {
  loading: () => <PageLoader label="Loading Contact Support..." />,
});

export default function ContactPage() {
  return <ContactClient />;
}
