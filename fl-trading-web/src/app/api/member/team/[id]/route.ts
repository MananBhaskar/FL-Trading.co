import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const authHeader = request.headers.get('authorization') || '';
    const rootMember = db.verifySession(authHeader);

    if (!rootMember) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: Session required to view team' },
        { status: 401 }
      );
    }

    const allTeam = db.getTeam(rootMember.id);

    // 1. Handle Tree Request: /api/member/team/tree
    if (id === 'tree') {
      const directs = allTeam.filter((m) => m.generation === 1);
      const tree = {
        id: rootMember.id,
        name: rootMember.name,
        rank: rootMember.rank || 'Unranked',
        status: rootMember.status || 'Inactive',
        children: directs.map((d) => ({
          ...d,
          children: allTeam.filter((m) => m.sponsorId === d.id),
        })),
      };

      return NextResponse.json({
        success: true,
        data: tree,
      });
    }

    // 2. Handle Root Member or Downline Member Lookup
    let member = allTeam.find((m) => m.id === id);
    if (!member && rootMember.id === id) {
      member = {
        id: rootMember.id,
        name: rootMember.name,
        phone: rootMember.phone,
        email: rootMember.email,
        level: rootMember.level || 0,
        generation: 0,
        rank: rootMember.rank || 'Unranked',
        joinedDate: rootMember.joinedDate,
        directCount: rootMember.directCount || 0,
        teamSize: rootMember.teamSize || 0,
        personalBV: rootMember.bvPoints || 0,
        teamBV: allTeam.reduce((sum, m) => sum + (m.personalBV || 0), 0),
        status: (rootMember.status === 'Active' ? 'Active' : 'Inactive') as 'Active' | 'Inactive',
        sponsorId: rootMember.sponsorId || 'SSH-10001',
      };
    }

    if (!member) {
      return NextResponse.json(
        { success: false, error: `Downline associate #${id} not found.` },
        { status: 404 }
      );
    }

    const directLegs = allTeam.filter((m) => m.sponsorId === id);

    return NextResponse.json({
      success: true,
      data: {
        ...member,
        directLegs,
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to retrieve downline associate details' },
      { status: 500 }
    );
  }
}
