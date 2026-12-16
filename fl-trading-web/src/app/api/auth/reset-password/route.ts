import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { identifier, otp, newPassword } = body;

    if (!identifier) {
      return NextResponse.json(
        { success: false, error: 'Associate ID or registered mobile is required.' },
        { status: 400 }
      );
    }

    if (!otp || otp.trim() !== '123456') {
      return NextResponse.json(
        { success: false, error: 'Invalid or expired OTP. Use demo code 123456.' },
        { status: 400 }
      );
    }

    if (!newPassword || newPassword.length < 6) {
      return NextResponse.json(
        { success: false, error: 'New password must be at least 6 characters.' },
        { status: 400 }
      );
    }

    const member = db.findMember(identifier);
    if (!member) {
      return NextResponse.json(
        { success: false, error: 'Account not found.' },
        { status: 404 }
      );
    }

    db.setPasswordForReset(member.id, newPassword);

    return NextResponse.json({
      success: true,
      message: 'Password reset successfully! You can now log in with your new password.',
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Error resetting password.' },
      { status: 500 }
    );
  }
}
