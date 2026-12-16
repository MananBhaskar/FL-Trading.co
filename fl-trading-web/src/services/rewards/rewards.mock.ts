import { IRewardsService } from './rewards.service.interface';
import {
  PublicRewardsCatalogResponse,
  PublicRanksResponse,
  RewardsSummaryResponse,
  ToursSummaryResponse,
  ClaimRewardResponse,
  RewardHistoryItem,
  MyRewardsResponse,
} from '@/types/rewards';
import {
  MOCK_REWARDS_SUMMARY,
  MOCK_TOURS_DATA,
  MOCK_REWARD_HISTORY,
} from '@/mock/rewards.mock.data';
import { RANKS_DATA } from '@/data/planData';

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

export class RewardsMockService implements IRewardsService {
  private summary = { ...MOCK_REWARDS_SUMMARY };
  private tours = [...MOCK_TOURS_DATA];
  private history: RewardHistoryItem[] = [...MOCK_REWARD_HISTORY];

  async getPublicCatalog(): Promise<PublicRewardsCatalogResponse> {
    await new Promise(r => setTimeout(r, 80));
    return {
      success: true,
      data: {
        fastTrackRewards: this.summary.fastTrackRewards.map(m => ({
          id: m.id,
          monthNumber: m.monthNumber,
          month: m.month,
          milestone: m.milestone,
          reward: m.reward,
          secondaryBonus: m.secondaryBonus,
          category: m.category,
          image: m.image,
          value: m.value,
          requiredRank: MONTH_RANKS[m.monthNumber] || 'Star Leader',
        })),
        tours: this.tours.map(t => ({
          id: t.id,
          rank: t.rank,
          destination: t.destination,
          duration: t.duration,
          qualificationWindow: t.qualificationWindow,
          image: t.image,
          type: t.type,
          highlights: t.highlights,
          teamNeeded: t.teamNeeded,
          requiredRankLevel: t.requiredRankLevel,
        })),
      },
    };
  }

  async getPublicRanks(): Promise<PublicRanksResponse> {
    await new Promise(r => setTimeout(r, 80));
    return {
      success: true,
      data: RANKS_DATA,
    };
  }

  async getRewardsSummary(_token?: string): Promise<RewardsSummaryResponse> {
    await new Promise(r => setTimeout(r, 100));
    return {
      success: true,
      data: {
        ...this.summary,
        history: this.history,
      },
    };
  }

  async getTours(_token?: string): Promise<ToursSummaryResponse> {
    await new Promise(r => setTimeout(r, 100));
    return {
      success: true,
      data: {
        tours: this.tours,
        currentRank: this.summary.currentRank,
        currentLevel: this.summary.currentLevel,
      },
    };
  }

  async getMyRewards(_token?: string): Promise<MyRewardsResponse> {
    await new Promise(r => setTimeout(r, 80));
    return {
      success: true,
      data: [],
    };
  }

  async claimReward(
    rewardId: string,
    rewardType: 'FAST_TRACK' | 'LIFETIME_TOUR' = 'FAST_TRACK',
    notes?: string,
    _token?: string
  ): Promise<ClaimRewardResponse> {
    await new Promise(r => setTimeout(r, 150));

    const newClaim: RewardHistoryItem = {
      id: `HIST-${Date.now().toString().slice(-6)}`,
      type: rewardType,
      rewardName: rewardType === 'LIFETIME_TOUR' ? `Tour Package [${rewardId}]` : `Fast-Track Milestone [${rewardId}]`,
      category: rewardType === 'LIFETIME_TOUR' ? 'Lifetime Tour' : 'Milestone Reward',
      qualificationPeriod: 'Current Qualification Cycle',
      claimedDate: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
      status: 'Requested',
      value: 'Processing',
      referenceNo: `SSH-CLM-${Math.floor(100000 + Math.random() * 900000)}`,
      details: {
        description: `Claim request submitted for ${rewardId}. Awaiting corporate admin review and dispatch scheduling.`,
        achievedTarget: 'Target criteria verified',
        dispatchTracking: 'Pending admin approval',
        notes: notes || 'Submitted via member portal',
      },
    };

    this.history.unshift(newClaim);

    return {
      success: true,
      message: `Reward [${rewardId}] claim registered successfully! Dispatch details sent to associate dashboard.`,
      claim: newClaim,
    };
  }
}

export const rewardsMockService = new RewardsMockService();
