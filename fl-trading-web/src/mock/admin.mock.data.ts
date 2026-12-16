import { AuditLog, ActivationRequest, EarningTransaction } from '@/lib/db';
import { MOCK_TRANSACTIONS } from '@/mock/earnings.mock.data';

export const MOCK_ADMIN_AUDIT_LOGS: AuditLog[] = [
  {
    id: 'AUD-908124',
    timestamp: new Date().toISOString(),
    action: 'SUNDAY_CLOSING_EXECUTED',
    actor: 'system_scheduler',
    targetId: 'ALL_MEMBERS',
    metadata: { timezone: 'Asia/Kolkata', totalGeneration: 28450, totalRepurchase: 3450 },
  },
  {
    id: 'AUD-908125',
    timestamp: new Date().toISOString(),
    action: 'ACTIVATION_APPROVED',
    actor: 'ADMIN-DESK-01',
    targetId: 'SSH-849204',
    metadata: { bvCredited: 100, newStatus: 'Active' },
  },
];

export const MOCK_ADMIN_WITHDRAWALS: EarningTransaction[] = MOCK_TRANSACTIONS.filter(
  t => t.type === 'Withdrawal Payout'
) as any[];
