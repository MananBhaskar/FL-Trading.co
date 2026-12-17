export interface FastTrackRewardMilestone {
  id: string;
  monthNumber: number;
  month: string;
  milestone: string;
  reward: string;
  secondaryBonus?: string;
  category: string;
  image: string;
  value?: string;
  status: 'Achieved' | 'Unlocked' | 'In Progress' | 'Locked' | 'Eligible' | 'Expired' | 'Forfeited';
  progress: number;
  badge: string;
  targetTeamSize: number;
  currentTeamSize: number;
  requiredRank?: string;
  requiredRankLevel?: number;
  daysRemaining?: number;
  remainingSeconds?: number;
  deadlineAt?: string | null;
  isExpired?: boolean;
  qualificationDeadline?: string;
  claimStatus: 'Not Eligible' | 'In Progress' | 'Eligible' | 'Requested' | 'Approved' | 'Dispatched' | 'Delivered' | 'Claimed' | 'Expired' | 'Forfeited';
  dispatchDetails?: {
    courier?: string;
    trackingNo?: string;
    dispatchedAt?: string;
    deliveryStatus?: string;
  };
}

export interface LifetimeTourItem {
  id: string;
  rewardId?: string;
  rank: string;
  destination: string;
  duration: string;
  qualificationWindow: string;
  image: string;
  type: string;
  highlights: string[];
  teamNeeded: string;
  requiredRankLevel: number;
  isUnlocked: boolean;
  status: 'Unlocked' | 'In Progress' | 'Locked' | 'Eligible';
  progress: number;
  targetTeamSize: number;
  currentTeamSize: number;
  claimStatus: 'Not Eligible' | 'In Progress' | 'Eligible' | 'Requested' | 'Approved' | 'Dispatched' | 'Delivered' | 'Claimed' | 'Rejected';
  claimedDate?: string;
  approvalDate?: string;
  voucherCode?: string;
  dispatchNotes?: string;
  dispatchDetails?: {
    voucherCode?: string;
    itineraryUrl?: string;
    travelDate?: string;
    approvedAt?: string;
    notes?: string;
  };
}

export interface RewardHistoryItem {
  id: string;
  type: 'FAST_TRACK' | 'LIFETIME_TOUR';
  rewardName: string;
  category: string;
  destination?: string;
  qualificationPeriod: string;
  claimedDate: string;
  status: 'Approved' | 'Dispatched' | 'Delivered' | 'Requested' | 'Claimed' | 'Rejected';
  value?: string;
  referenceNo?: string;
  details: {
    description: string;
    achievedTarget: string;
    dispatchTracking?: string;
    notes?: string;
  };
}

export interface RewardsSummaryData {
  currentRank: string;
  currentLevel: number;
  directCount: number;
  teamSize: number;
  currentPeriodDaysRemaining: number;
  activatedAt?: string | null;
  chainBrokenAtMonth?: number | null;
  fastTrackRewards: FastTrackRewardMilestone[];
  tours: LifetimeTourItem[];
  history: RewardHistoryItem[];
  totalClaimedRewardsValue: number;
  nextMilestone: FastTrackRewardMilestone | null;
  nextTour: LifetimeTourItem | null;
}

export interface PublicFastTrackRewardItem {
  id: string;
  monthNumber: number;
  month: string;
  milestone: string;
  reward: string;
  secondaryBonus?: string;
  category: string;
  image: string;
  value?: string;
  requiredRank?: string;
}

export interface PublicLifetimeTourItem {
  id: string;
  rank: string;
  destination: string;
  duration: string;
  qualificationWindow: string;
  image: string;
  type: string;
  highlights: string[];
  teamNeeded: string;
  requiredRankLevel: number;
}

export interface PublicRewardsCatalogData {
  fastTrackRewards: PublicFastTrackRewardItem[];
  tours: PublicLifetimeTourItem[];
}

export interface PublicRewardsCatalogResponse {
  success: boolean;
  data: PublicRewardsCatalogData;
  error?: string;
}

export interface RewardsSummaryResponse {
  success: boolean;
  data: RewardsSummaryData;
  error?: string;
}

export interface ToursSummaryResponse {
  success: boolean;
  data: {
    tours: LifetimeTourItem[];
    currentRank: string;
    currentLevel: number;
  };
  error?: string;
}

export interface ClaimRewardRequest {
  rewardId: string;
  rewardType?: 'FAST_TRACK' | 'LIFETIME_TOUR';
  notes?: string;
}

export interface ClaimRewardResponse {
  success: boolean;
  message?: string;
  error?: string;
  claim?: RewardHistoryItem;
}

export interface PublicRankItem {
  id?: number | string;
  level: number;
  rank: string;
  qualification: string;
  teamSize: number;
  perEntry: number;
  generationIncome: number;
  rankPool: number;
  poolDisplay?: string;
  badgeColor: string;
  icon: string;
  targetMonths: number;
  perks: string;
}

export interface PublicRanksResponse {
  success: boolean;
  data: PublicRankItem[];
  error?: string;
}

export interface EarnedRewardRecord {
  id: number | string;
  userId?: number;
  rewardId: number | string;
  unlockedAt?: string | null;
  expiryAt?: string | null;
  claimStatus: string;
  claimedAt?: string | null;
  dispatchedAt?: string | null;
  dispatchNotes?: string | null;
  reward?: {
    id: number | string;
    name?: string;
    category?: 'FAST_TRACK' | 'LIFETIME_TOUR' | string;
    targetMonth?: number | null;
    qualifyingTeamCount?: number | null;
    rewardDescription?: string;
    tourDestination?: string | null;
    tripDuration?: string | null;
    expiryPolicy?: string | null;
  };
}

export interface MyRewardsResponse {
  success: boolean;
  data: EarnedRewardRecord[];
  message?: string;
  error?: string;
}
