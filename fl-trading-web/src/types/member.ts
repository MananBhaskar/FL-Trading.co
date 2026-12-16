import { AssociateMember, TeamMember, EarningTransaction, ProfileChangeRequest } from '@/lib/db';

export interface RankData {
  level: number;
  rank: string;
  qualification: string;
  teamSize: number;
  perEntry: number;
  generationIncome: number;
  rankPool: number;
  badgeColor: string;
  icon: string;
  targetMonths: number;
  perks: string;
}

export interface LastWeekClosingInfo {
  amount: number;
  weekNumber?: number;
  year?: number;
  dateRange?: string;
  closedAt?: string;
}

export interface DashboardKPIs {
  generationWallet: number;
  repurchaseBVWallet: number;
  activeTeam: number;
  availableWithdrawal: number;
  lastWeekPayout?: number;
  lastWeekLabel?: string;
  lastWeekClosedAt?: string;
  directsCount: number;
  totalEarned: number;
  totalWithdrawn: number;
  teamBV: number;
}

export interface ReferralInfo {
  link: string;
  code: string;
  whatsappShareText: string;
}

export interface RankProgressInfo {
  currentRank: RankData;
  nextRank: RankData | null;
  progressPercent: number;
  remainingDirects: number;
  remainingTeam: number;
  directCurrent: number;
  directTarget: number;
  teamCurrent: number;
  teamTarget: number;
  qualification: string;
  perks: string;
}

export interface RecentGenerationEntry {
  id: string;
  date: string;
  memberId: string;
  level: number;
  commission: number;
  status: string;
  description: string;
}

export interface QuickAccessItem {
  id: string;
  title: string;
  subtitle: string;
  route: string;
  iconName: string;
  badge: string;
}

export interface DashboardData {
  member: AssociateMember;
  kpis: DashboardKPIs;
  lastWeekClosing?: LastWeekClosingInfo;
  referral: ReferralInfo;
  rankProgress: RankProgressInfo;
  recentGenerationEntries: RecentGenerationEntry[];
  quickAccess: QuickAccessItem[];
  weeklyClosingSchedule: {
    closingTime: string;
    timezone: string;
    withdrawalWindow: string;
  };
}

export interface UpdateProfileRequest {
  name?: string;
  phone?: string;
  email?: string;
  gender?: string;
  avatar?: string;
  address?: {
    street?: string;
    city?: string;
    state?: string;
    pincode?: string;
  };
  pan?: string;
  aadhaar?: string;
  bankDetails?: {
    account?: string;
    ifsc?: string;
    bankName?: string;
    holderName?: string;
    upi?: string;
  };
}

export interface ProfileResponse {
  success: boolean;
  data?: AssociateMember;
  message?: string;
  error?: string;
}

export interface ProfileApprovalRequestPayload {
  name: string;
  phone: string;
  email?: string;
  avatar?: string;
  address?: {
    street?: string;
    city?: string;
    state?: string;
    pincode?: string;
  };
  reason: string;
}

export interface ProfileApprovalResponse {
  success: boolean;
  data?: ProfileChangeRequest;
  latestRequest?: ProfileChangeRequest | null;
  requests?: ProfileChangeRequest[];
  message?: string;
  error?: string;
}

export interface DashboardResponse {
  success: boolean;
  data?: DashboardData;
  error?: string;
}
