import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { FAST_TRACK_REWARDS, TOURS_DATA } from '@/data/planData';
import { FastTrackRewardMilestone, LifetimeTourItem } from '@/types/rewards';

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization') || '';
    const member = db.verifySession(authHeader);

    if (!member) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: Session required to view rewards' },
        { status: 401 }
      );
    }

    const team = db.getTeam(member.id);
    const teamSize = Math.max(member.teamSize || 0, team.length);
    const directCount = Math.max(member.directCount || 0, team.filter(m => m.generation === 1).length);
    const memberLevel = member.level || (directCount >= 5 ? 1 : 0);

    const targetSizes = [5, 25, 125, 625, 3125, 15625, 78125, 390625];
    const currentGoingMonth = Math.min(8, memberLevel + 1);
    const currentPeriodDaysRemaining = 30;
    const monthsDeadlines = targetSizes.map((_, idx) => `Month ${idx + 1} Window`);

    // Compute dynamic Fast-Track status
    const fastTrackRewards: FastTrackRewardMilestone[] = FAST_TRACK_REWARDS.map((r, idx) => {
      const monthNum = idx + 1;
      const targetSize = targetSizes[idx] || 5;
      const current = idx === 0 ? directCount : teamSize;
      const isAchieved = current >= targetSize || memberLevel >= monthNum;
      const progress = Math.min(100, Math.round((current / targetSize) * 100));
      const daysRemaining = isAchieved
        ? 0
        : currentPeriodDaysRemaining + Math.max(0, monthNum - currentGoingMonth) * 30;

      let status: 'Achieved' | 'Unlocked' | 'In Progress' | 'Locked' = 'Locked';
      let badge = `${current}/${targetSize} Active`;
      let claimStatus: FastTrackRewardMilestone['claimStatus'] = 'Not Eligible';

      if (isAchieved) {
        status = 'Achieved';
        badge = 'Eligible';
        claimStatus = 'Eligible';
      } else if (monthNum === currentGoingMonth) {
        status = 'In Progress';
        claimStatus = 'In Progress';
      } else {
        status = 'Locked';
        claimStatus = 'Not Eligible';
      }

      return {
        ...r,
        id: `ft-m${monthNum}`,
        monthNumber: monthNum,
        progress,
        status,
        badge,
        targetTeamSize: targetSize,
        currentTeamSize: current,
        daysRemaining,
        qualificationDeadline: monthsDeadlines[idx],
        claimStatus,
      };
    });

    // Compute dynamic Tours status
    const tourRequiredLevels = [4, 5, 6, 7, 8];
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

    const nextMilestone = fastTrackRewards.find(r => r.status !== 'Achieved') || null;
    const nextTour = tours.find(t => !t.isUnlocked) || null;
    const history = db.getRewardClaims ? db.getRewardClaims(member.id) : [];

    return NextResponse.json({
      success: true,
      data: {
        currentRank: member.rank || 'Registered Associate',
        currentLevel: memberLevel,
        directCount,
        teamSize,
        currentPeriodDaysRemaining,
        fastTrackRewards,
        tours,
        history,
        totalClaimedRewardsValue: 0,
        nextMilestone,
        nextTour,
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to load rewards' },
      { status: 500 }
    );
  }
}
