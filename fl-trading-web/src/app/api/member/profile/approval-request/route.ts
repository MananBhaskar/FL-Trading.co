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

    const requests = db.getProfileChangeRequests(member.id);
    return NextResponse.json({
      success: true,
      data: requests,
      latestRequest: requests[0] || null,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to load profile approval requests' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const authHeader = request.headers.get('authorization');
    const member = authHeader ? db.verifySession(authHeader) : null;

    if (!member) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: invalid or missing session token' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const name = (body.name || '').trim();
    const phone = (body.phone || '').trim();
    const email = (body.email || '').trim();
    const reason = (body.reason || '').trim();

    if (!name || !phone) {
      return NextResponse.json(
        { success: false, error: 'Full name and mobile number are required.' },
        { status: 400 }
      );
    }

    const cleanPhone = phone.replace(/[^0-9]/g, '');
    if (cleanPhone.length < 10) {
      return NextResponse.json(
        { success: false, error: 'Please enter a valid 10-digit mobile phone number.' },
        { status: 400 }
      );
    }

    if (!reason) {
      return NextResponse.json(
        { success: false, error: 'Please specify a reason for your profile correction request.' },
        { status: 400 }
      );
    }

    const created = db.submitProfileChangeRequest(
      member.id,
      {
        name,
        phone,
        email,
        avatar: (body.avatar || '').trim(),
        address: {
          street: (body.address?.street || '').trim(),
          city: (body.address?.city || '').trim(),
          state: (body.address?.state || '').trim(),
          pincode: (body.address?.pincode || '').trim(),
        },
      },
      reason
    );

    return NextResponse.json({
      success: true,
      message: 'Profile change request sent to Admin for approval.',
      data: created,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to submit profile approval request' },
      { status: 500 }
    );
  }
}
