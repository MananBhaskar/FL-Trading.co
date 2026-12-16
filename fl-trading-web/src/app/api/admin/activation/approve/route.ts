import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { requestId, memberId, adminId = 'ADMIN-SUPER-01' } = body;

    if (!requestId) {
      return NextResponse.json(
        { success: false, error: 'Mandatory requestId is required for admin approval' },
        { status: 400 }
      );
    }

    // Process administrative approval with database transaction and audit log
    const result = db.approveActivationRequest(requestId, adminId, memberId);

    return NextResponse.json({
      success: true,
      message: `Activation request #${requestId} successfully approved by ${adminId}. Member account is now ACTIVE.`,
      member: result.member,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Administrative approval failed' },
      { status: 500 }
    );
  }
}
