import { DashboardData } from '@/types/member';
import { MOCK_SEED_MEMBERS } from '@/mock/auth.mock.data';
import { RANKS_DATA, COMPANY_INFO } from '@/data/planData';

const currentRank = null; // Unranked
const nextRank = RANKS_DATA[0]; // Star Leader (Level 1)

export const MOCK_DASHBOARD_DATA: DashboardData = {
  member: MOCK_SEED_MEMBERS[0],
  kpis: {
    generationWallet: 20000,
    repurchaseBVWallet: 3450,
    activeTeam: 2,
    availableWithdrawal: 28450,
    directsCount: 2,
    totalEarned: 48450,
    totalWithdrawn: 20000,
    teamBV: 3500,
  },
  referral: {
    link: 'https://fltrading.in/register?ref=FLT-849204',
    code: 'FLT-849204',
    whatsappShareText: 'Join FL Trading.co Skyfee™ Sanitary Pads Business with me! Sponsoring ID: FLT-849204. Register for ₹0 Free Registration and unlock 8-Level Generation earnings: https://fltrading.in/register?ref=FLT-849204',
  },
  rankProgress: {
    currentRank: null,
    nextRank: RANKS_DATA[0],
    progressPercent: 40,
    remainingDirects: 3,
    remainingTeam: 3,
    directCurrent: 2,
    directTarget: 5,
    teamCurrent: 2,
    teamTarget: 5,
    qualification: '5 Direct Joinings',
    perks: '1 Bonus Sanitary Pad Pack',
  },
  recentGenerationEntries: [
    {
      id: 'GEN-01',
      date: '20 Nov 2026',
      memberId: 'SSH-1011',
      level: 1,
      commission: 300,
      status: 'Credited',
      description: 'L1 Generation Commission on Skyfee™ Kit',
    },
    {
      id: 'GEN-02',
      date: '20 Nov 2026',
      memberId: 'SSH-1012',
      level: 1,
      commission: 300,
      status: 'Credited',
      description: 'L1 Generation Commission on Skyfee™ Kit',
    },
    {
      id: 'GEN-03',
      date: '19 Nov 2026',
      memberId: 'SSH-1013',
      level: 1,
      commission: 300,
      status: 'Credited',
      description: 'L1 Generation Commission on Skyfee™ Kit',
    },
    {
      id: 'GEN-04',
      date: '18 Nov 2026',
      memberId: 'SSH-201',
      level: 2,
      commission: 100,
      status: 'Credited',
      description: 'L2 Generation Commission on Skyfee™ Kit',
    },
    {
      id: 'GEN-05',
      date: '17 Nov 2026',
      memberId: 'SSH-202',
      level: 2,
      commission: 100,
      status: 'Credited',
      description: 'L2 Generation Commission on Skyfee™ Kit',
    },
  ],
  quickAccess: [
    { id: 'genealogy', title: '5×5 Matrix Team', subtitle: '5×5 Downline Matrix & Team Hierarchy', route: 'my-team', iconName: 'Users', badge: '30 Members' },
    { id: 'repurchase-store', title: 'Products & Repurchase', subtitle: 'Order Skyfee™ Anion Sanitary Packs', route: 'products', iconName: 'ShoppingBag', badge: '100 BV Store' },
    { id: 'my-orders', title: 'My Orders & Invoices', subtitle: 'Order Tracking, GST Receipts & Reorders', route: 'orders', iconName: 'FileText', badge: 'GST Invoices' },
    { id: 'fast-track-tours', title: 'Rewards & Tours', subtitle: 'Monthly Rewards & Lifetime Tour Bonanza', route: 'ranks-rewards', iconName: 'Trophy', badge: 'Tour Unlocked' },
    { id: 'payout-wallet', title: 'Payout Wallet', subtitle: 'Generation Ledger, Payouts & IMPS Withdrawals', route: 'wallet', iconName: 'Wallet', badge: '₹28,450 Available' },
  ],
  weeklyClosingSchedule: {
    closingTime: 'Every Sunday at 12:00 AM (Midnight)',
    timezone: 'Asia/Kolkata (IST, UTC+05:30)',
    withdrawalWindow: 'Anytime Claims 24/7 (Min ₹1,000 • Admin Approval)',
  },
};
