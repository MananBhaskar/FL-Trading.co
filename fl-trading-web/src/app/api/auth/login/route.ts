import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyAdminCredentials, ADMIN_CONFIG } from '@/lib/adminAuth';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { associateId, phone, email, password } = body;

    const identifier = (associateId || phone || email || '').trim();
    if (!identifier) {
      return NextResponse.json(
        { success: false, error: 'Please provide Associate ID, registered phone number, or admin email.' },
        { status: 400 }
      );
    }

    if (!password || !String(password).trim()) {
      return NextResponse.json(
        { success: false, error: 'Please provide your account password.' },
        { status: 400 }
      );
    }

    // 1. Check for Authorized Super Admin Credentials
    if (verifyAdminCredentials(identifier, password)) {
      const adminUrl = process.env.NEXT_PUBLIC_ADMIN_URL || 'http://localhost:3001';
      const token = `admin_jwt_${Date.now()}`;
      return NextResponse.json({
        success: true,
        message: 'Welcome back, Rajesh Verma! Super Admin session authorized.',
        isAdmin: true,
        adminRedirectUrl: `${adminUrl}?auth=true&token=${token}`,
        token,
        member: ADMIN_CONFIG.user,
      });
    }

    // Guard: If explicitly attempting admin login with invalid password, do not fall back to member store
    const lowerId = identifier.toLowerCase();
    const isExplicitAdminAttempt =
      lowerId === ADMIN_CONFIG.email.toLowerCase() ||
      lowerId === 'admin' ||
      lowerId.startsWith('admin@') ||
      lowerId === 'superadmin';

    if (isExplicitAdminAttempt) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Invalid Administrator password. Please enter the authorized Super Admin password.' 
        },
        { status: 401 }
      );
    }

    const member = db.findMember(identifier);

    if (!member) {
      return NextResponse.json(
        { 
          success: false, 
          error: `No account found for "${identifier}". Please verify your credentials or register for free.` 
        },
        { status: 404 }
      );
    }

    // Verify registered member password
    if (!member.password || member.password !== password) {
      return NextResponse.json(
        { success: false, error: 'Invalid password. Please check your credentials.' },
        { status: 401 }
      );
    }

    const token = db.createSession(member.id);
    const isFirstTime = member.status === 'Inactive' || !member.isActivated;
    const greeting = isFirstTime ? `Welcome, ${member.name}!` : `Welcome back, ${member.name}!`;

    return NextResponse.json({
      success: true,
      message: greeting,
      isFirstLogin: isFirstTime,
      token,
      member: {
        ...member,
        isFirstLogin: isFirstTime,
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Login failed.' },
      { status: 500 }
    );
  }
}
