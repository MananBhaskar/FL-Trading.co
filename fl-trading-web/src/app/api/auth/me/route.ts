import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: Request) {
  try {
    const authHeader = request.headers.get('authorization');
    if (!authHeader) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: missing authentication session token' },
        { status: 401 }
      );
    }

    const member = db.verifySession(authHeader);
    if (!member) {
      return NextResponse.json(
        { success: false, error: 'Session expired or invalid. Please log in again.' },
        { status: 401 }
      );
    }

    return NextResponse.json({
      success: true,
      member,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to authenticate session' },
      { status: 500 }
    );
  }
}
