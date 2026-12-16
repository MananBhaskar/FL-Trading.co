import dynamic from 'next/dynamic';
import { PageLoader } from '@/components/PageLoader';

const ProfileClient = dynamic(() => import('./ProfileClient'), {
  loading: () => <PageLoader label="Loading Profile & KYC..." />,
});

export default function MemberProfilePage() {
  return <ProfileClient />;
}
