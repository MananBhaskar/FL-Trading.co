import dynamic from 'next/dynamic';
import { PageLoader } from '@/components/PageLoader';

const WalletClient = dynamic(() => import('./WalletClient'), {
  loading: () => <PageLoader label="Loading Settlement Vault..." />,
});

export default function WalletPage() {
  return <WalletClient />;
}
