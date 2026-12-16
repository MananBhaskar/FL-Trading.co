import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { TOURS_DATA } from '@/data/planData';
import { LifetimeTourItem } from '@/types/rewards';

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization') || '';
    const member = db.verifySession(authHeader);

    if (!member) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: Session required to view tours' },
        { status: 401 }
      );
    }

    const team = db.getTeam(member.id);
    const teamSize = Math.max(member.teamSize || 0, team.length);
    const memberLevel = member.level || 0;

    const tourRequiredLevels = [4, 5, 6, 7, 8];
    const targetSizes = [5, 25, 125, 625, 3125, 15625, 78125, 390625];

    const tours: LifetimeTourItem[] = TOURS_DATA.map((t, idx) => {
      const reqLevel = tourRequiredLevels[idx];
      const isUnlocked = memberLevel >= reqLevel;
      const reqSize = targetSizes[reqLevel - 1];
      const progress = Math.min(100, Math.round((teamSize / reqSize) * 100));

      let status: 'Unlocked' | 'In Progress' | 'Locked' = 'Locked';
      let claimStatus: LifetimeTourItem['claimStatus'] = 'Not Eligible';

      if (isUnlocked) {
        status = 'Unlocked';
        claimStatus = 'Eligible';
      } else if (memberLevel >= 4 && reqLevel === memberLevel + 1) {
        status = 'In Progress';
        claimStatus = 'In Progress';
      } else if (memberLevel === 3 && reqLevel === 4) {
        status = 'In Progress';
        claimStatus = 'In Progress';
      } else {
        status = 'Locked';
        claimStatus = 'Not Eligible';
      }

      return {
        ...t,
        id: `tour-lvl${reqLevel}`,
        requiredRankLevel: reqLevel,
        isUnlocked,
        status,
        progress,
        targetTeamSize: reqSize,
        currentTeamSize: teamSize,
        claimStatus,
      };
    });

    return NextResponse.json({
      success: true,
      data: {
        tours,
        currentRank: member.rank || 'Star',
        currentLevel: memberLevel,
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to load tours' },
      { status: 500 }
    );
  }
}
