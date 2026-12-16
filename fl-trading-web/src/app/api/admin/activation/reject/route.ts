import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const { requestId, reason, adminId = 'ADMIN-DESK-01' } = body;

    if (!requestId || !reason) {
      return NextResponse.json(
        { success: false, error: 'requestId and rejection reason are required' },
        { status: 400 }
      );
    }

    const updated = db.rejectActivationRequest(requestId, reason, adminId);
    return NextResponse.json({
      success: true,
      message: `Activation request #${requestId} rejected.`,
      data: updated,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to reject activation request' },
      { status: 400 }
    );
  }
}
