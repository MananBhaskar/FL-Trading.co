import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { phone } = body;

    if (!phone || !phone.trim()) {
      return NextResponse.json(
        { success: false, error: 'Mobile phone number is required.' },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `OTP sent successfully to ${phone}. (Demo code: 123456)`,
      otp: '123456',
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to dispatch OTP.' },
      { status: 500 }
    );
  }
}
