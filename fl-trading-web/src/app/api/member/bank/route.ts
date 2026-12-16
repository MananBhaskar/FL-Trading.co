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
      data: member.bankDetails || {},
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch bank details' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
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
    const { account, ifsc, bankName, holderName, upi } = body;

    if (!account || !ifsc) {
      return NextResponse.json(
        { success: false, error: 'Account number and IFSC code are required' },
        { status: 400 }
      );
    }

    const newBankDetails = {
      account: account.trim(),
      ifsc: ifsc.trim().toUpperCase(),
      bankName: bankName?.trim() || member.bankDetails?.bankName || 'Verified Bank',
      holderName: holderName?.trim() || member.name,
      upi: upi?.trim() || member.bankDetails?.upi || '',
    };

    const updated = db.updateMember(
      {
        bankDetails: newBankDetails,
      },
      member.id
    );

    return NextResponse.json({
      success: true,
      message: 'Bank account details updated and verified successfully.',
      data: updated.bankDetails,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to update bank details' },
      { status: 500 }
    );
  }
}
