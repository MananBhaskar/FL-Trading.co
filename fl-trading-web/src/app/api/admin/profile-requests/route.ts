import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const requests = db.getProfileChangeRequests();
    return NextResponse.json({
      success: true,
      data: requests,
      count: requests.length,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch profile change requests' },
      { status: 500 }
    );
  }
}
