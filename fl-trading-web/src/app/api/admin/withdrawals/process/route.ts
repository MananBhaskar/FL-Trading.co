import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const { transactionId, utr, adminId = 'ADMIN-DESK-01' } = body;

    if (!transactionId || !utr) {
      return NextResponse.json(
        { success: false, error: 'transactionId and bank UTR reference are required' },
        { status: 400 }
      );
    }

    const result = db.processWithdrawal(transactionId, utr, adminId);
    return NextResponse.json({
      success: true,
      message: `Withdrawal ${transactionId} processed successfully with UTR ${utr}. Disbursed 100% (Zero Deductions).`,
      data: result.transaction,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to process withdrawal' },
      { status: 400 }
    );
  }
}
