import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await request.json().catch(() => ({}));
    const { status, adminId = 'ADMIN-DESK-01' } = body;

    if (!status || !['Active', 'Pending Verification', 'Inactive'].includes(status)) {
      return NextResponse.json(
        { success: false, error: 'Valid status is required (Active, Pending Verification, or Inactive)' },
        { status: 400 }
      );
    }

    const updated = db.updateMemberStatus(id, status as any, adminId);
    return NextResponse.json({
      success: true,
      message: `Member ${id} status updated to ${status}.`,
      data: updated,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to update member status' },
      { status: 400 }
    );
  }
}
