import {
  PublicRewardsCatalogResponse,
  PublicRanksResponse,
  RewardsSummaryResponse,
  ToursSummaryResponse,
  ClaimRewardResponse,
  MyRewardsResponse,
} from '@/types/rewards';

export interface IRewardsService {
  getPublicCatalog(): Promise<PublicRewardsCatalogResponse>;
  getPublicRanks(): Promise<PublicRanksResponse>;
  getRewardsSummary(token?: string): Promise<RewardsSummaryResponse>;
  getTours(token?: string): Promise<ToursSummaryResponse>;
  getMyRewards(token?: string): Promise<MyRewardsResponse>;
  claimReward(
    rewardId: string,
    rewardType?: 'FAST_TRACK' | 'LIFETIME_TOUR',
    notes?: string,
    token?: string
  ): Promise<ClaimRewardResponse>;
}
