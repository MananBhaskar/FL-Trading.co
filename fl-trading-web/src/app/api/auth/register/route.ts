import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(request: Request) {
  try {
    const body = await request.json();

    // 1. Full Name Validation
    if (!body.fullName || !body.fullName.trim()) {
      return NextResponse.json(
        { success: false, error: 'Full legal name is required.' },
        { status: 400 }
      );
    }
    if (body.fullName.trim().length < 2) {
      return NextResponse.json(
        { success: false, error: 'Full name must be at least 2 characters.' },
        { status: 400 }
      );
    }

    // 2. Mobile Phone Validation (10-digit Indian mobile)
    if (!body.phone || !body.phone.trim()) {
      return NextResponse.json(
        { success: false, error: 'Mobile phone number is required.' },
        { status: 400 }
      );
    }
    const cleanPhone = body.phone.replace(/[^0-9]/g, '');
    const phoneTenDigits = cleanPhone.length > 10 && cleanPhone.startsWith('91') 
      ? cleanPhone.slice(-10) 
      : cleanPhone;

    if (!/^[6-9]\d{9}$/.test(phoneTenDigits)) {
      return NextResponse.json(
        { success: false, error: 'Please enter a valid 10-digit mobile number starting with 6, 7, 8, or 9.' },
        { status: 400 }
      );
    }

    // 3. Email Validation (Required)
    if (!body.email || !body.email.trim()) {
      return NextResponse.json(
        { success: false, error: 'Email address is required.' },
        { status: 400 }
      );
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(body.email.trim())) {
      return NextResponse.json(
        { success: false, error: 'Please enter a valid email address.' },
        { status: 400 }
      );
    }

    // 4. Password Validation (Required, min 6 characters)
    if (!body.password || body.password.length < 6) {
      return NextResponse.json(
        { success: false, error: 'Password is required and must be at least 6 characters long.' },
        { status: 400 }
      );
    }
    if (body.confirmPassword && body.password !== body.confirmPassword) {
      return NextResponse.json(
        { success: false, error: 'Password and Confirm Password do not match.' },
        { status: 400 }
      );
    }

    // 5. PAN Card Validation (Required for TDS compliance)
    if (!body.pan || !body.pan.trim()) {
      return NextResponse.json(
        { success: false, error: 'PAN Card number is required for income tax & TDS compliance.' },
        { status: 400 }
      );
    }
    const cleanPan = body.pan.trim().toUpperCase();
    if (!/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(cleanPan)) {
      return NextResponse.json(
        { success: false, error: 'Invalid PAN format. PAN must be a valid 10-character alphanumeric code (e.g. ABCDE1234F).' },
        { status: 400 }
      );
    }

    // 6. Optional Sponsor Validation
    let sponsorId = 'SSH-10001';
    let sponsorName = 'Rajesh Verma (Founder Desk)';

    if (body.sponsorId && body.sponsorId.trim()) {
      const cleanSponsorCode = body.sponsorId.split(' ')[0].trim().toUpperCase();
      const sponsorCheck = db.findSponsor(cleanSponsorCode);
      if (!sponsorCheck.valid) {
        return NextResponse.json(
          { success: false, error: `Invalid sponsor code '${cleanSponsorCode}'. Leave sponsor empty for direct onboarding or provide a verified ID.` },
          { status: 400 }
        );
      }
      sponsorId = sponsorCheck.sponsorId || cleanSponsorCode;
      sponsorName = sponsorCheck.sponsorName || 'Active Leader';
    }

    const { member, token } = db.registerAssociate({
      ...body,
      phone: phoneTenDigits,
      email: body.email.trim().toLowerCase(),
      sponsorId,
      sponsorName,
      password: body.password,
      pan: cleanPan,
      aadhaar: 'PENDING-KYC',
      accountNumber: body.accountNumber?.trim() || '',
      ifscCode: body.ifscCode?.trim().toUpperCase() || '',
      bankName: body.bankName?.trim() || 'Verified Bank Account',
      accountHolderName: body.accountHolderName?.trim() || body.fullName.trim(),
      upiId: body.upiId?.trim() || '',
    });

    return NextResponse.json({
      success: true,
      message: `Registration successful! Your Associate ID is ${member.id}`,
      token,
      member,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Registration failed.' },
      { status: 500 }
    );
  }
}
