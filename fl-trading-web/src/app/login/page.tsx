import dynamic from 'next/dynamic';
import { PageLoader } from '@/components/PageLoader';

const LoginClient = dynamic(() => import('./LoginClient'), {
  loading: () => <PageLoader label="Loading Associate Login..." />,
});

export default function LoginPage() {
  return <LoginClient />;
}
