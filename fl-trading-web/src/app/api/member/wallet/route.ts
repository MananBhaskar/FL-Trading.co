import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization') || '';
    const member = db.verifySession(authHeader);

    if (!member) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: Session required to view wallet' },
        { status: 401 }
      );
    }

    const transactions = db.getTransactions(member.id);
    const wallet = db.getWallet(member.id);

    const isInactive = !member.isActivated || member.status === 'Inactive';

    const generationWallet = isInactive ? 0 : transactions
      .filter(t => t.type === 'Generation Payout' && t.amount > 0)
      .reduce((sum, t) => sum + t.amount, 0);

    const repurchaseBVWallet = isInactive ? 0 : transactions
      .filter(t => t.type === 'Retail Margin' && t.amount > 0)
      .reduce((sum, t) => sum + t.amount, 0);

    const totalEarned = isInactive ? 0 : transactions
      .filter(t => t.amount > 0)
      .reduce((sum, t) => sum + t.amount, 0);

    const totalWithdrawn = isInactive ? 0 : Math.abs(
      transactions
        .filter(t => t.amount < 0)
        .reduce((sum, t) => sum + t.amount, 0)
    );

    // Withdrawals/claims are open anytime (24/7)
    const isWindowOpen = true;

    const walletData = {
      walletOverview: {
        generationWallet,
        repurchaseBVWallet,
        availableWithdrawal: wallet.balance,
        totalEarned,
        totalWithdrawn,
        pendingPayout: 0,
        currency: 'INR',
      },
      kycDetails: {
        pan: member.pan || '',
        aadhaar: member.aadhaar || 'PENDING-KYC',
        kycVerified: member.kycVerified === true,
        status: member.kycVerified ? 'VERIFIED' : 'PENDING',
      },
      bankDetails: {
        account: member.bankDetails?.account || '',
        ifsc: member.bankDetails?.ifsc || '',
        bankName: member.bankDetails?.bankName || 'Pending Bank Addition',
        holderName: member.bankDetails?.holderName || member.name,
        upi: member.bankDetails?.upi || '',
        status: member.bankDetails?.account ? 'VERIFIED' : 'PENDING',
      },
      payoutSchedule: {
        withdrawalWindow: {
          isOpen: isWindowOpen,
          dayWindow: 'Anytime Claims 24/7 (Min ₹1,000 • Admin Approval)',
          timezone: 'Asia/Kolkata',
        },
        nextSundayClosing: 'Sunday at 23:59:59 IST',
      },
      recentTransactions: transactions.slice(0, 15).map(t => ({
        ...t,
        deductions: 0,
        netAmount: t.amount,
      })),
    };

    return NextResponse.json({
      success: true,
      data: walletData,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to load wallet data' },
      { status: 500 }
    );
  }
}
