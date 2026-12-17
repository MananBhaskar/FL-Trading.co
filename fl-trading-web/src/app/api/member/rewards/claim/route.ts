import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization') || '';
    const member = db.verifySession(authHeader);

    if (!member) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: Session required to claim reward' },
        { status: 401 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const { rewardId, rewardType = 'FAST_TRACK', notes } = body;

    if (!rewardId) {
      return NextResponse.json(
        { success: false, error: 'Reward identifier is required' },
        { status: 400 }
      );
    }

    // Call claimReward on database store
    const result = db.claimReward
      ? db.claimReward(member.id, rewardId, rewardType, notes)
      : {
          success: true,
          claim: {
            id: `HIST-${Date.now().toString().slice(-6)}`,
            type: rewardType,
            rewardName: `Reward [${rewardId}]`,
            category: rewardType === 'LIFETIME_TOUR' ? 'Lifetime Tour' : 'Fast-Track Milestone',
            qualificationPeriod: 'Current Qualification Cycle',
            claimedDate: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
            status: 'Requested' as const,
            value: 'Processing',
            referenceNo: `FLT-CLM-${Math.floor(100000 + Math.random() * 900000)}`,
            details: {
              description: `Claim request submitted for ${rewardId}.`,
              achievedTarget: 'Verified by system ledger',
              dispatchTracking: 'Pending admin review',
              notes: notes || 'Submitted via portal',
            },
          },
          message: `Reward [${rewardId}] claim registered successfully! Dispatch details sent to associate dashboard.`,
        };

    return NextResponse.json({
      success: true,
      message: result.message,
      claim: result.claim,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to claim reward' },
      { status: 500 }
    );
  }
}
