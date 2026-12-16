import dynamic from 'next/dynamic';
import { PageLoader } from '@/components/PageLoader';

const MyTeamClient = dynamic(() => import('./MyTeamClient'), {
  loading: () => <PageLoader label="Loading 5×5 Matrix Team..." />,
});

export default function MemberMyTeamPage() {
  return <MyTeamClient />;
}
