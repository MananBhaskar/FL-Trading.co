import { AssociateMember } from '@/lib/db';

export const MOCK_SPONSORS: Record<string, { id: string; name: string; rank: string }> = {
  'FLT-10001': { id: 'FLT-10001', name: 'FL Trading.co Company Desk (Founder Desk)', rank: 'Company Root' },
  'SSH-10001': { id: 'SSH-10001', name: 'FL Trading.co Company Desk (Founder Desk)', rank: 'Company Root' },
};

export const MOCK_SEED_MEMBERS: Array<AssociateMember & { password?: string }> = [];
