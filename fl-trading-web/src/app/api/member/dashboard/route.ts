import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { RANKS_DATA, COMPANY_INFO } from '@/data/planData';

export async function GET(request: Request) {
  try {
    const authHeader = request.headers.get('authorization');
    const member = authHeader ? db.verifySession(authHeader) : null;

    if (!member) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: please login to view member dashboard' },
        { status: 401 }
      );
    }

    const team = db.getTeam(member.id);
    const transactions = db.getTransactions(member.id);
    const wallet = db.getWallet(member.id);

    const currentRankInfo = RANKS_DATA.find(
      r => r.rank.toLowerCase() === member.rank.toLowerCase()
    ) || RANKS_DATA[0];

    const nextRankInfo = RANKS_DATA.find(r => r.level === (currentRankInfo.level + 1)) || null;

    // Directs and Team Calculations
    const directs = team.filter(t => t.generation === 1);
    const activeDirects = directs.filter(t => t.status === 'Active').length;
    const totalTeamActive = team.filter(t => t.status === 'Active').length;
    const currentTeamBV = team.reduce((sum, t) => sum + (t.personalBV || 0), 0) + (member.bvPoints || 0);

    // 1. Generation Earnings Calculation
    const generationTransactions = transactions.filter(t => t.type === 'Generation Payout');
    const generationWalletAmount = generationTransactions.reduce((sum, t) => sum + t.amount, 0);

    // 2. Repurchase BV Wallet Calculation (8% BV Commission on repeat product orders)
    const repurchaseTransactions = transactions.filter(
      t => t.type === 'Retail Margin' || t.description?.toLowerCase().includes('repurchase')
    );
    const repurchaseBVAmount = repurchaseTransactions.reduce((sum, t) => sum + t.amount, 0);

    // 3. Rank Progress Calculations (per-level count, not cumulative team size)
    const targetLevel = nextRankInfo ? nextRankInfo.level : currentRankInfo.level;
    const levelActiveCount = team.filter(
      t => t.generation === targetLevel && t.status === 'Active'
    ).length;
    const teamTarget = nextRankInfo ? nextRankInfo.teamSize : currentRankInfo.teamSize;
    const progressPercent = nextRankInfo
      ? Math.min(100, Math.round((levelActiveCount / nextRankInfo.teamSize) * 100))
      : 100;
    const remainingDirects = Math.max(0, 5 - activeDirects);
    const remainingTeam = nextRankInfo ? Math.max(0, nextRankInfo.teamSize - levelActiveCount) : 0;

    // 4. Recent Generation Commission Entries Table (Live data from transaction ledger)
    const recentGenerationEntries = generationTransactions.slice(0, 6).map((tx, idx) => ({
      id: tx.id || `GEN-${idx + 1}`,
      date: tx.date,
      memberId: tx.fromAssociate || '—',
      level: tx.level || 1,
      commission: tx.amount,
      status: tx.status || 'Credited',
      description: tx.description,
    }));

    // 5. Quick Access Shortcuts
    const quickAccess = [
      { id: 'genealogy', title: '5×5 Matrix Team', subtitle: '5×5 Downline Matrix & Team Hierarchy', route: 'my-team', iconName: 'Users', badge: `${totalTeamActive} Members` },
      { id: 'repurchase-store', title: 'Products & Repurchase', subtitle: 'Order Skyfee™ Anion Sanitary Packs', route: 'products', iconName: 'ShoppingBag', badge: '100 BV Store' },
      { id: 'my-orders', title: 'My Orders & Invoices', subtitle: 'Order Tracking, GST Receipts & Reorders', route: 'orders', iconName: 'FileText', badge: 'GST Invoices' },
      { id: 'fast-track-tours', title: 'Rewards & Tours', subtitle: 'Monthly Rewards & Lifetime Tour Bonanza', route: 'ranks-rewards', iconName: 'Trophy', badge: currentRankInfo.level >= 4 ? 'Tour Unlocked' : 'Ruby Milestone' },
      { id: 'payout-wallet', title: 'Payout Wallet', subtitle: 'Generation Ledger, Payouts & IMPS Withdrawals', route: 'wallet', iconName: 'Wallet', badge: `₹${wallet.balance.toLocaleString('en-IN')} Available` },
    ];

    return NextResponse.json({
      success: true,
      data: {
        member: {
          id: member.id,
          name: member.name,
          email: member.email,
          phone: member.phone,
          gender: member.gender,
          rank: member.rank,
          level: currentRankInfo.level,
          sponsorId: member.sponsorId,
          sponsorName: member.sponsorName,
          joinedDate: member.joinedDate,
          isActivated: member.isActivated,
          status: member.status,
          kycVerified: member.kycVerified,
          bvPoints: member.bvPoints,
          bankDetails: member.bankDetails,
          address: member.address,
        },
        kpis: {
          generationWallet: generationWalletAmount,
          repurchaseBVWallet: repurchaseBVAmount,
          activeTeam: totalTeamActive,
          availableWithdrawal: wallet.balance,
          directsCount: activeDirects,
          totalEarned: wallet.totalEarned,
          totalWithdrawn: wallet.totalWithdrawn,
          teamBV: currentTeamBV,
        },
        referral: {
          link: `https://fltrading.in/register?ref=${member.id}`,
          code: member.id,
          whatsappShareText: `Join FL Trading.co Skyfee™ Sanitary Pads Business with me! Sponsoring ID: ${member.id}. Register for ₹0 Free Registration and unlock 8-Level Generation earnings: https://fltrading.in/register?ref=${member.id}`,
        },
        rankProgress: {
          currentRank: currentRankInfo,
          nextRank: nextRankInfo,
          progressPercent,
          remainingDirects,
          remainingTeam,
          directCurrent: activeDirects,
          directTarget: 5,
          teamCurrent: levelActiveCount,
          teamTarget,
          qualification: nextRankInfo ? nextRankInfo.qualification : 'Highest Rank Achieved',
          perks: nextRankInfo ? nextRankInfo.perks : currentRankInfo.perks,
        },
        recentGenerationEntries,
        quickAccess,
        weeklyClosingSchedule: {
          closingTime: COMPANY_INFO.closingSchedule || 'Every Sunday at 12:00 AM (Midnight)',
          timezone: 'Asia/Kolkata (IST, UTC+05:30)',
          withdrawalWindow: 'Anytime Claims 24/7 (Min ₹1,000 • Admin Approval)',
        },
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to generate dashboard data' },
      { status: 500 }
    );
  }
}
