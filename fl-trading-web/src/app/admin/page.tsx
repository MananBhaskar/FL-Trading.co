import dynamic from 'next/dynamic';
import { PageLoader } from '@/components/PageLoader';

const AdminClient = dynamic(() => import('./AdminClient'), {
  loading: () => <PageLoader label="Redirecting to Admin Portal..." />,
});

export default function AdminPage() {
  return <AdminClient />;
}
