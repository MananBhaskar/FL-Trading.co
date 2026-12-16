import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { requestId, action, reason = '', adminId = 'ADMIN-SUPER-01' } = body;

    if (!requestId || !['APPROVE', 'REJECT'].includes(action)) {
      return NextResponse.json(
        { success: false, error: 'requestId and valid action (APPROVE or REJECT) are required.' },
        { status: 400 }
      );
    }

    if (action === 'APPROVE') {
      const result = db.approveProfileChangeRequest(requestId, adminId);
      return NextResponse.json({
        success: true,
        message: `Profile change request ${requestId} approved and member profile updated.`,
        data: result.request,
        member: result.member,
      });
    }

    const rejected = db.rejectProfileChangeRequest(
      requestId,
      reason || 'Rejected by administrator',
      adminId
    );
    return NextResponse.json({
      success: true,
      message: `Profile change request ${requestId} rejected.`,
      data: rejected,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to process profile change request' },
      { status: 500 }
    );
  }
}
