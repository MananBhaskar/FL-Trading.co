import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const code = searchParams.get('code') || '';

    if (!code.trim()) {
      return NextResponse.json(
        { success: false, valid: false, error: 'Sponsor code parameter is required' },
        { status: 400 }
      );
    }

    const result = db.findSponsor(code.trim());

    if (!result.valid) {
      return NextResponse.json({
        success: false,
        valid: false,
        error: result.error || 'Sponsor code not found.',
      });
    }

    return NextResponse.json({
      success: true,
      valid: true,
      sponsorId: result.sponsorId,
      sponsorName: result.sponsorName,
      sponsorRank: result.sponsorRank,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, valid: false, error: error.message || 'Failed to verify sponsor' },
      { status: 500 }
    );
  }
}
