import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status') || undefined;

    const withdrawals = db.getWithdrawalRequests(status);
    return NextResponse.json({
      success: true,
      data: withdrawals,
      count: withdrawals.length,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch withdrawals' },
      { status: 500 }
    );
  }
}
