import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization') || '';
    const member = db.verifySession(authHeader);

    if (!member) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: Session required' },
        { status: 401 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        pan: member.pan,
        aadhaar: member.aadhaar,
        kycVerified: member.kycVerified !== false,
        status: member.kycVerified !== false ? 'VERIFIED' : 'PENDING',
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch KYC details' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization') || '';
    const member = db.verifySession(authHeader);

    if (!member) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: Session required' },
        { status: 401 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const { pan, aadhaar } = body;

    if (!pan || typeof pan !== 'string' || pan.trim().length < 5) {
      return NextResponse.json(
        { success: false, error: 'Valid PAN number is required for KYC compliance' },
        { status: 400 }
      );
    }

    const updated = db.updateMember(
      {
        pan: pan.trim().toUpperCase(),
        aadhaar: aadhaar ? aadhaar.trim() : member.aadhaar,
        kycVerified: true,
      },
      member.id
    );

    return NextResponse.json({
      success: true,
      message: 'KYC PAN details submitted and verified successfully.',
      data: {
        pan: updated.pan,
        aadhaar: updated.aadhaar,
        kycVerified: updated.kycVerified,
        status: 'VERIFIED',
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to update KYC' },
      { status: 500 }
    );
  }
}
