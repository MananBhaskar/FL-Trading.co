import { NextRequest, NextResponse } from 'next/server';
import { db, GENERATION_COMMISSION_RATES } from '@/lib/db';
import { GenerationCount, TeamSummary } from '@/types/team';

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization') || '';
    const member = db.verifySession(authHeader);

    if (!member) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: Session required to view team' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const generationParam = searchParams.get('generation') || searchParams.get('level');
    const statusParam = searchParams.get('status');
    const searchParam = searchParams.get('search');

    const allTeam = db.getTeam(member.id);

    let filtered = [...allTeam];

    if (generationParam && generationParam !== 'All' && generationParam !== 'ALL') {
      const gNum = Number(generationParam);
      filtered = filtered.filter((m) => m.generation === gNum);
    }

    if (statusParam && statusParam !== 'ALL') {
      filtered = filtered.filter((m) => m.status.toLowerCase() === statusParam.toLowerCase());
    }

    if (searchParam) {
      const q = searchParam.toLowerCase().trim();
      filtered = filtered.filter(
        (m) =>
          m.name.toLowerCase().includes(q) ||
          m.id.toLowerCase().includes(q) ||
          m.phone.includes(q)
      );
    }

    const directs = allTeam.filter((t) => t.generation === 1);
    const activeMembers = allTeam.filter((t) => t.status === 'Active').length;
    const inactiveMembers = allTeam.filter((t) => t.status === 'Inactive').length;
    const totalTeamBV = allTeam.reduce((acc, curr) => acc + (curr.personalBV || 0), 0);

    const generationBreakdown: GenerationCount[] = [];
    for (let g = 1; g <= 8; g++) {
      const genMembers = allTeam.filter((m) => m.generation === g);
      generationBreakdown.push({
        generation: g,
        count: genMembers.length,
        activeCount: genMembers.filter((m) => m.status === 'Active').length,
        totalBV: genMembers.reduce((sum, m) => sum + (m.personalBV || 0), 0),
        commissionRate: GENERATION_COMMISSION_RATES[g] || 32,
      });
    }

    const summary: TeamSummary = {
      totalMembers: allTeam.length,
      activeMembers,
      inactiveMembers,
      directsCount: directs.length,
      totalTeamBV,
      generationBreakdown,
      directTarget: 5,
      directProgressPercent: Math.min(100, Math.round((directs.length / 5) * 100)),
    };

    const matrixLegs = directs.map((d) => ({
      ...d,
      subTeam: allTeam.filter((t) => t.sponsorId === d.id),
    }));

    return NextResponse.json({
      success: true,
      data: {
        allMembers: filtered,
        directs,
        summary,
        matrixLegs,
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch team data' },
      { status: 500 }
    );
  }
}
