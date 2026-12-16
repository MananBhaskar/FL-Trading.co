import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization') || '';
    const member = db.verifySession(authHeader);

    if (!member) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: Session required to request withdrawal' },
        { status: 401 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const { amount, mode = 'UPI' } = body;
    const idempotencyKey =
      request.headers.get('idempotency-key') ||
      request.headers.get('x-idempotency-key') ||
      body.idempotencyKey;

    // Server-side validation: minimum ₹1,000 across all levels
    if (!amount || typeof amount !== 'number' || amount <= 0) {
      return NextResponse.json(
        { success: false, error: 'Please specify a valid withdrawal amount greater than zero' },
        { status: 400 }
      );
    }

    if (amount < 1000) {
      return NextResponse.json(
        {
          success: false,
          error: 'Minimum withdrawal amount is ₹1,000. Amounts below ₹1,000 carry forward to the next week.',
        },
        { status: 400 }
      );
    }

    // Withdrawals/claims can be submitted anytime (24/7) for Admin approval
    // Submit withdrawal claim for Admin approval (pending approval until approved)
    const txn = db.requestWithdrawal(amount, mode, idempotencyKey, member.id);
    return NextResponse.json({
      success: true,
      message: `Claim request of ₹${amount.toLocaleString('en-IN')} submitted! Pending Admin approval.`,
      data: {
        ...txn,
        grossAmount: amount,
        deductions: 0,
        netAmount: amount,
        channel: mode,
        status: 'Pending Approval',
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Withdrawal request failed' },
      { status: 400 }
    );
  }
}
