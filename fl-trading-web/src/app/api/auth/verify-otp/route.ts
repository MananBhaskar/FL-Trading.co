import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { phone, otp } = body;

    if (!phone || !otp) {
      return NextResponse.json(
        { success: false, valid: false, error: 'Phone number and OTP are required.' },
        { status: 400 }
      );
    }

    if (otp.trim() === '123456') {
      return NextResponse.json({
        success: true,
        valid: true,
        message: 'OTP verified successfully.',
      });
    }

    return NextResponse.json(
      { success: false, valid: false, error: 'Invalid verification OTP. Please enter 123456.' },
      { status: 400 }
    );
  } catch (error: any) {
    return NextResponse.json(
      { success: false, valid: false, error: error.message || 'Failed to verify OTP.' },
      { status: 500 }
    );
  }
}
