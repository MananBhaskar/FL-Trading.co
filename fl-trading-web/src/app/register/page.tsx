import dynamic from 'next/dynamic';
import { PageLoader } from '@/components/PageLoader';

const RegisterClient = dynamic(() => import('./RegisterClient'), {
  loading: () => <PageLoader label="Loading Associate Registration..." />,
});

export default function RegisterPage() {
  return <RegisterClient />;
}
