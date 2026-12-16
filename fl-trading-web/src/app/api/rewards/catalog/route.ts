import { NextResponse } from 'next/server';
import { FAST_TRACK_REWARDS, TOURS_DATA } from '@/data/planData';
import { PublicFastTrackRewardItem, PublicLifetimeTourItem } from '@/types/rewards';
import { getBackendBaseUrl } from '@/lib/backendUrl';

const REMOTE_API_BASE = getBackendBaseUrl();

const MONTH_RANKS: Record<number, string> = {
  1: 'Star Leader',
  2: 'Silver Leader',
  3: 'Gold Leader',
  4: 'Ruby Leader',
  5: 'Platinum Leader',
  6: 'Diamond Leader',
  7: 'Crown Leader',
  8: 'King Leader',
};

const TOUR_REQUIRED_LEVELS = [4, 5, 6, 7, 8];

export async function GET() {
  try {
    if (REMOTE_API_BASE) {
      try {
        const upstream = await fetch(`${REMOTE_API_BASE}/api/rewards/catalog`, {
          cache: 'no-store',
        });
        if (upstream.ok) {
          const data = await upstream.json();
          return NextResponse.json(data, { headers: { 'Cache-Control': 'no-store' } });
        }
      } catch {
        // Fallback to local catalog when remote backend is unreachable
      }
    }

    const fastTrackRewards: PublicFastTrackRewardItem[] = FAST_TRACK_REWARDS.map((r, idx) => {
      const monthNumber = idx + 1;
      return {
        id: `ft-m${monthNumber}`,
        monthNumber,
        month: r.month,
        milestone: r.milestone,
        reward: r.reward,
        secondaryBonus: r.secondaryBonus,
        category: r.category,
        image: r.image,
        value: r.value,
        requiredRank: MONTH_RANKS[monthNumber] || 'Star Leader',
      };
    });

    const tours: PublicLifetimeTourItem[] = TOURS_DATA.map((t, idx) => ({
      id: `tour-lvl${TOUR_REQUIRED_LEVELS[idx] || idx + 4}`,
      rank: t.rank,
      destination: t.destination,
      duration: t.duration,
      qualificationWindow: t.qualificationWindow,
      image: t.image,
      type: t.type,
      highlights: t.highlights,
      teamNeeded: t.teamNeeded,
      requiredRankLevel: TOUR_REQUIRED_LEVELS[idx] || idx + 4,
    }));

    return NextResponse.json(
      {
        success: true,
        data: {
          fastTrackRewards,
          tours,
        },
      },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to load rewards catalog' },
      { status: 500 }
    );
  }
}
