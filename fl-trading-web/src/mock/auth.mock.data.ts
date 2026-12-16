import { AssociateMember } from '@/lib/db';

export const MOCK_SPONSORS: Record<string, { id: string; name: string; rank: string }> = {
  'SSH-10001': { id: 'SSH-10001', name: 'SS Healthcare Company Desk (Founder Desk)', rank: 'Company Root' },
};

export const MOCK_SEED_MEMBERS: Array<AssociateMember & { password?: string }> = [];
