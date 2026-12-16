import { IRewardsService } from './rewards.service.interface';
import { rewardsMockService } from './rewards.mock';
import { rewardsLiveService } from './rewards.live';
import { apiClient } from '../apiClient';

const isMockMode = (): boolean => apiClient.isMockMode();

export const rewardsService: IRewardsService = {
  getPublicCatalog: () => (isMockMode() ? rewardsMockService.getPublicCatalog() : rewardsLiveService.getPublicCatalog()),
  getPublicRanks: () => (isMockMode() ? rewardsMockService.getPublicRanks() : rewardsLiveService.getPublicRanks()),
  getRewardsSummary: (token) => (isMockMode() ? rewardsMockService.getRewardsSummary(token) : rewardsLiveService.getRewardsSummary(token)),
  getTours: (token) => (isMockMode() ? rewardsMockService.getTours(token) : rewardsLiveService.getTours(token)),
  getMyRewards: (token) => (isMockMode() ? rewardsMockService.getMyRewards(token) : rewardsLiveService.getMyRewards(token)),
  claimReward: (rewardId, rewardType, notes, token) => (isMockMode() ? rewardsMockService.claimReward(rewardId, rewardType, notes, token) : rewardsLiveService.claimReward(rewardId, rewardType, notes, token)),
};

export * from './rewards.service.interface';
export { rewardsMockService, rewardsLiveService };
