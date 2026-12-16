import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: Request) {
  try {
    const authHeader = request.headers.get('authorization');
    const member = authHeader ? db.verifySession(authHeader) : null;

    if (!member) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: invalid or missing session token' },
        { status: 401 }
      );
    }

    return NextResponse.json({
      success: true,
      data: member,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to load member profile' },
      { status: 500 }
    );
  }
}

export async function PUT() {
  return NextResponse.json(
    {
      success: false,
      error: 'Profile details are locked after registration. Please submit a profile change request for Admin approval.',
    },
    { status: 403 }
  );
}
