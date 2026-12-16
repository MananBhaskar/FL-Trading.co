import { IRewardsService } from './rewards.service.interface';
import {
  FastTrackRewardMilestone,
  LifetimeTourItem,
  PublicFastTrackRewardItem,
  PublicLifetimeTourItem,
  PublicRankItem,
  PublicRanksResponse,
  PublicRewardsCatalogResponse,
  RewardsSummaryResponse,
  ToursSummaryResponse,
  ClaimRewardResponse,
  MyRewardsResponse,
} from '@/types/rewards';
import { FAST_TRACK_REWARDS, RANKS_DATA, TOURS_DATA } from '@/data/planData';
import { apiClient } from '@/services/apiClient';
import { resolveMemberRank } from '@/lib/rankUtils';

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

const TARGET_SIZES = [5, 25, 125, 625, 3125, 15625, 78125, 390625];
const TOUR_REQUIRED_LEVELS = [4, 5, 6, 7, 8];

function formatLeaderRankName(name?: string): string | undefined {
  const trimmed = String(name || '').trim();
  if (!trimmed) return undefined;
  return trimmed.toLowerCase().includes('leader') ? trimmed : `${trimmed} Leader`;
}

function mapCatalogArray(items: any[]): {
  fastTrackRewards: PublicFastTrackRewardItem[];
  tours: PublicLifetimeTourItem[];
} {
  const fastTrackRewards: PublicFastTrackRewardItem[] = items
    .filter((item) => item.category === 'FAST_TRACK')
    .map((item, idx) => {
      const monthNumber = Number(item.targetMonth || item.requiredRank?.level || idx + 1) || idx + 1;
      const fallback = FAST_TRACK_REWARDS[monthNumber - 1];
      return {
        id: String(item.id),
        monthNumber,
        month: item.month || `Month ${monthNumber}`,
        milestone: item.milestone || fallback?.milestone || `${item.qualifyingTeamCount || TARGET_SIZES[monthNumber - 1] || 5} Associates`,
        reward: item.name || item.reward || item.rewardDescription || fallback?.reward || '',
        secondaryBonus: item.secondaryBonus || fallback?.secondaryBonus,
        category: item.displayCategory || fallback?.category || 'Milestone Reward',
        image: item.image || fallback?.image || '/skyfee-product.jpg',
        value: item.value || fallback?.value || 'Milestone Bonus',
        requiredRank:
          formatLeaderRankName(item.requiredRank?.name) ||
          MONTH_RANKS[monthNumber] ||
          'Star Leader',
      };
    });

  const tours: PublicLifetimeTourItem[] = items
    .filter((item) => item.category === 'LIFETIME_TOUR')
    .map((item, idx) => {
      const reqLevel = Number(item.requiredRank?.level || item.requiredRankLevel || TOUR_REQUIRED_LEVELS[idx] || idx + 4);
      const fallback = TOURS_DATA[idx];
      const rankName = item.requiredRank?.name
        ? `${item.requiredRank.name} (Level ${reqLevel})`
        : item.rank || fallback?.rank || `Level ${reqLevel}`;
      return {
        id: String(item.id),
        rank: rankName,
        destination: item.tourDestination || item.destination || item.name || fallback?.destination || '',
        duration: item.tripDuration || item.duration || fallback?.duration || '2 Nights / 3 Days',
        qualificationWindow: item.expiryPolicy || item.qualificationWindow || fallback?.qualificationWindow || 'Lifetime (Zero Time Pressure)',
        image: item.image || fallback?.image || '/skyfee-product.jpg',
        type: item.tourType || item.type || fallback?.type || 'Lifetime Tour Package',
        highlights:
          Array.isArray(item.highlights) && item.highlights.length > 0
            ? item.highlights
            : fallback?.highlights || [item.rewardDescription || item.description].filter(Boolean),
        teamNeeded: item.teamNeeded || fallback?.teamNeeded || `${item.qualifyingTeamCount || TARGET_SIZES[reqLevel - 1] || ''} Associates`.trim(),
        requiredRankLevel: reqLevel,
      };
    });

  return { fastTrackRewards, tours };
}

function normalizeTourClaimStatus(
  rawClaimStatus: unknown,
  isUnlocked: boolean,
  status: LifetimeTourItem['status']
): LifetimeTourItem['claimStatus'] {
  const upper = String(rawClaimStatus || '').trim().toUpperCase();
  if (upper === 'DELIVERED') return 'Delivered';
  if (upper === 'DISPATCHED') return 'Dispatched';
  if (upper === 'APPROVED' || upper === 'CONFIRMED') return 'Approved';
  if (upper === 'CLAIMED') return 'Claimed';
  if (upper === 'REQUESTED' || upper === 'PENDING') return 'Requested';
  if (upper === 'REJECTED') return 'Rejected';
  if (upper === 'ELIGIBLE' || upper === 'AVAILABLE') return 'Eligible';
  if (upper === 'IN PROGRESS' || upper === 'IN_PROGRESS') return 'In Progress';
  if (upper === 'NOT ELIGIBLE' || upper === 'NOT_ELIGIBLE') return 'Not Eligible';

  return isUnlocked ? 'Eligible' : status === 'In Progress' ? 'In Progress' : 'Not Eligible';
}

function normalizeTourItem(t: any, idx: number, currentTeamSize = 0, currentLevel = 0): LifetimeTourItem {
  const reqLevel = Number(t.requiredRankLevel || t.requiredLevel || TOUR_REQUIRED_LEVELS[idx] || idx + 4);
  const fallback = TOURS_DATA[idx] || TOURS_DATA.find((x) => x.rank.includes(`Level ${reqLevel}`));
  const targetTeamSize = Number(t.targetTeamSize) || TARGET_SIZES[reqLevel - 1] || 625;
  const teamNow = Number(t.currentTeamSize ?? currentTeamSize) || 0;
  const isUnlocked = Boolean(t.isUnlocked ?? t.isQualified ?? (currentLevel >= reqLevel));
  const progress =
    typeof t.progress === 'number'
      ? t.progress
      : isUnlocked
        ? 100
        : Math.min(100, Math.round((teamNow / targetTeamSize) * 100));

  let status: LifetimeTourItem['status'] = t.status;
  if (!status) {
    status = isUnlocked ? 'Unlocked' : currentLevel >= reqLevel - 1 && currentLevel >= 3 ? 'In Progress' : 'Locked';
  }

  const rawTourStatus = String(t.status || '').trim();
  const statusLooksLikeClaim = /^(claimed|requested|pending|approved|confirmed|dispatched|delivered|rejected)$/i.test(
    rawTourStatus
  );
  const claimStatus = normalizeTourClaimStatus(
    t.claimStatus ?? t.claim_status ?? (statusLooksLikeClaim ? rawTourStatus : undefined),
    isUnlocked,
    status
  );

  const rankLabel =
    t.rank ||
    (t.requiredRank ? `${t.requiredRank} (Level ${reqLevel})` : fallback?.rank || `Level ${reqLevel}`);

  const voucherCode = t.voucherCode || t.dispatchDetails?.voucherCode || undefined;
  const dispatchNotes = t.dispatchNotes || t.dispatchDetails?.notes || undefined;
  const dispatchDetails =
    t.dispatchDetails ||
    (voucherCode || dispatchNotes || t.approvalDate
      ? {
          voucherCode,
          notes: dispatchNotes,
          approvedAt: t.approvalDate,
        }
      : undefined);

  const extractedTourNum = typeof t.id === 'string' ? t.id.match(/TOUR(\d+)$/i)?.[1] : undefined;
  const resolvedRewardId = String(
    t.rewardId ?? t.catalogRewardId ?? (extractedTourNum || t.id || `tour-lvl${reqLevel}`)
  );

  return {
    id: String(t.id ?? `tour-lvl${reqLevel}`),
    rewardId: resolvedRewardId,
    rank: rankLabel,
    destination: t.destination || t.title || fallback?.destination || 'Lifetime Tour',
    duration: t.duration || fallback?.duration || '2 Nights / 3 Days',
    qualificationWindow: t.qualificationWindow || t.expiry || fallback?.qualificationWindow || 'Lifetime (Zero Time Pressure)',
    image: t.image || fallback?.image || '/skyfee-product.jpg',
    type: t.type || fallback?.type || 'Lifetime Tour Package',
    highlights:
      Array.isArray(t.highlights) && t.highlights.length > 0
        ? t.highlights
        : fallback?.highlights || [t.description].filter(Boolean),
    teamNeeded: t.teamNeeded || fallback?.teamNeeded || `${targetTeamSize.toLocaleString('en-IN')} Associates`,
    requiredRankLevel: reqLevel,
    isUnlocked,
    status,
    progress,
    targetTeamSize,
    currentTeamSize: teamNow,
    claimStatus,
    claimedDate: t.claimedDate || t.claimedAt,
    approvalDate: t.approvalDate || t.dispatchedAt,
    voucherCode,
    dispatchNotes,
    dispatchDetails,
  };
}

export class RewardsLiveService implements IRewardsService {
  async getPublicCatalog(): Promise<PublicRewardsCatalogResponse> {
    try {
      const backendRes = await apiClient.get<any>('/api/rewards/catalog');

      // Support both { data: { fastTrackRewards, tours } } and BE { data: Reward[] }
      if (backendRes?.success && backendRes.data) {
        if (Array.isArray(backendRes.data.fastTrackRewards) || Array.isArray(backendRes.data.tours)) {
          return {
            success: true,
            data: {
              fastTrackRewards: backendRes.data.fastTrackRewards || [],
              tours: backendRes.data.tours || [],
            },
          };
        }

        if (Array.isArray(backendRes.data)) {
          const mapped = mapCatalogArray(backendRes.data);
          if (mapped.fastTrackRewards.length > 0 || mapped.tours.length > 0) {
            return { success: true, data: mapped };
          }
        }
      }
    } catch {
      // Fallback to /api/public/rewards if /api/rewards/catalog fails
    }

    return apiClient.get<PublicRewardsCatalogResponse>('/api/public/rewards');
  }

  async getPublicRanks(): Promise<PublicRanksResponse> {
    try {
      const res = await apiClient.get<any>('/api/ranks');
      const list = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];

      if (list.length > 0) {
        const merged: PublicRankItem[] = list.map((r: any, idx: number) => {
          const level = Number(r.level) || idx + 1;
          const fallback = RANKS_DATA.find((x) => x.level === level) || RANKS_DATA[idx] || RANKS_DATA[0];
          const teamSize = Number(r.teamTarget ?? r.teamSize ?? fallback.teamSize) || fallback.teamSize;
          const perEntry = Number(r.perEntryAmount ?? r.perEntry ?? fallback.perEntry) || fallback.perEntry;
          const rankPool = Number(r.poolAmount ?? r.rankPool ?? fallback.rankPool) || fallback.rankPool;

          return {
            id: r.id,
            level,
            rank: r.name || r.rank || fallback.rank,
            qualification: r.qualification || fallback.qualification,
            teamSize,
            perEntry,
            generationIncome: Number(r.generationIncome ?? fallback.generationIncome) || teamSize * perEntry,
            rankPool,
            poolDisplay: r.poolDisplay || fallback.poolDisplay,
            badgeColor: r.badgeColor || fallback.badgeColor,
            icon: r.icon || fallback.icon,
            targetMonths: Number(r.targetMonths ?? fallback.targetMonths) || level,
            perks: r.perks || fallback.perks,
          };
        });

        return { success: true, data: merged };
      }
    } catch {
      // Fallback to planData RANKS_DATA if backend /api/ranks is temporarily unreachable
    }

    return {
      success: true,
      data: RANKS_DATA,
    };
  }

  async getRewardsSummary(token?: string): Promise<RewardsSummaryResponse> {
    const headers: Record<string, string> = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await apiClient.get<any>('/api/member/rewards', { headers });

    // If backend already returns full RewardsSummaryData
    if (res?.success && res.data && Array.isArray(res.data.fastTrackRewards)) {
      return res as RewardsSummaryResponse;
    }

    // Adapter for NestJS SS-HealthCare_BE GET /api/member/rewards ({ timeline, currentMonth, activeRewardsCount })
    if (res?.success && res.data && Array.isArray(res.data.timeline)) {
      const timeline: any[] = res.data.timeline;
      const [toursRes, rankProgressRes, publicRanksRes, catalogRes] = await Promise.all([
        this.getTours(token).catch(() => ({ success: false, data: { tours: [], currentRank: 'Unranked', currentLevel: 0 } })),
        apiClient.get<any>('/api/ranks/me', { headers }).catch(() => null),
        this.getPublicRanks().catch(() => ({ success: false, data: [] as PublicRankItem[] })),
        this.getPublicCatalog().catch(() => ({ success: false, data: { fastTrackRewards: [], tours: [] } })),
      ]);
      const publicRanks: PublicRankItem[] = Array.isArray(publicRanksRes?.data) ? publicRanksRes.data : [];
      const catalogFastTrack: PublicFastTrackRewardItem[] = Array.isArray(catalogRes?.data?.fastTrackRewards)
        ? catalogRes.data.fastTrackRewards
        : [];

      const rankData = rankProgressRes?.data;
      const hasRankProgress = Boolean(rankProgressRes?.success && rankData);
      const directCount = Number(rankData?.directActiveCount ?? 0) || 0;
      const teamSize = Number(rankData?.activeTeam ?? 0) || 0;

      const resolvedRank = resolveMemberRank({
        rankName: rankData?.currentRankName || rankData?.currentRank || toursRes?.data?.currentRank,
        officialLevel: rankData?.currentLevel ?? toursRes?.data?.currentLevel,
        nextRankLevel: rankData?.nextRank?.level,
        directCount: hasRankProgress ? directCount : undefined,
      });
      const currentLevel = resolvedRank.level;
      const currentRank = resolvedRank.displayTitle;

      const activatedAt: string | null = res.data.activatedAt ?? null;
      const serverBrokenMonth: number | null =
        typeof res.data.chainBrokenAtMonth === 'number' ? res.data.chainBrokenAtMonth : null;

      const rawFastTrackRewards: FastTrackRewardMilestone[] = timeline.map((item: any, idx: number) => {
        const monthNumber = Number(item.month || idx + 1) || idx + 1;
        const fallback = FAST_TRACK_REWARDS[monthNumber - 1];
        const targetTeamSize = Number(item.targetTeam) || TARGET_SIZES[monthNumber - 1] || 5;
        const currentTeam = hasRankProgress
          ? monthNumber === 1
            ? directCount
            : teamSize
          : monthNumber === 1
            ? Math.max(directCount, Number(item.achievedTeam) || 0)
            : teamSize;
        const rawStatus = String(item.claimStatus || item.status || '').toUpperCase();
        const isGiven =
          rawStatus === 'APPROVED' ||
          rawStatus === 'DISPATCHED' ||
          rawStatus === 'DELIVERED';
        const isPendingClaim =
          rawStatus === 'CLAIMED' ||
          rawStatus === 'REQUESTED' ||
          rawStatus === 'PENDING';
        const isClaimed = isGiven || isPendingClaim;

        const deadlineAt: string | null =
          item.deadlineAt ||
          item.expiryAt ||
          (activatedAt
            ? new Date(new Date(activatedAt).getTime() + monthNumber * 30 * 86400 * 1000).toISOString()
            : null);
        const deadlineMs = deadlineAt ? Date.parse(deadlineAt) : NaN;
        const serverRemainingSeconds =
          typeof item.remainingSeconds === 'number' ? Math.max(0, item.remainingSeconds) : undefined;
        const isPastDeadline =
          (Number.isFinite(deadlineMs) && Date.now() > deadlineMs) ||
          (serverRemainingSeconds !== undefined && serverRemainingSeconds <= 0);

        const isUnlockedByRank =
          currentLevel >= monthNumber ||
          (monthNumber === 1
            ? currentTeam >= targetTeamSize
            : currentLevel >= monthNumber - 1 && currentTeam >= targetTeamSize);

        // Respect backend's explicit isCompleted if provided alongside deadline; otherwise rank/claim determines completion
        const isCompleted =
          isClaimed ||
          Boolean(item.isCompleted) ||
          (!isPastDeadline && isUnlockedByRank);

        const isExpired =
          !isCompleted &&
          (rawStatus === 'EXPIRED' ||
            rawStatus === 'FORFEITED' ||
            Boolean(item.isExpired) ||
            Boolean(item.isForfeited) ||
            (serverBrokenMonth !== null && monthNumber >= serverBrokenMonth) ||
            isPastDeadline);

        const progress = isCompleted ? 100 : Math.min(100, Math.round((currentTeam / targetTeamSize) * 100));

        const reqLevel = Number(item.requiredRankLevel ?? item.requiredRankId ?? monthNumber) || monthNumber;
        const catalogItem =
          catalogFastTrack.find((c) => c.id === String(item.id)) ||
          catalogFastTrack.find((c) => c.monthNumber === monthNumber);
        const matchedRank =
          publicRanks.find((r) => r.level === reqLevel) ||
          publicRanks.find((r) => r.teamSize === targetTeamSize) ||
          publicRanks.find((r) => r.level === monthNumber);
        const formattedMatchedRank = formatLeaderRankName(matchedRank?.rank);
        const requiredRank =
          formatLeaderRankName(item.requiredRank) ||
          catalogItem?.requiredRank ||
          formattedMatchedRank ||
          MONTH_RANKS[monthNumber] ||
          'Star Leader';

        let claimStatus: FastTrackRewardMilestone['claimStatus'] = 'Not Eligible';
        if (rawStatus === 'DELIVERED') claimStatus = 'Delivered';
        else if (rawStatus === 'DISPATCHED') claimStatus = 'Dispatched';
        else if (rawStatus === 'APPROVED') claimStatus = 'Approved';
        else if (isPendingClaim) claimStatus = 'Claimed';
        else if (isExpired) claimStatus = 'Expired';
        else if (isCompleted) claimStatus = 'Eligible';
        else if (monthNumber === Math.min(8, currentLevel + 1)) claimStatus = 'In Progress';

        const status: FastTrackRewardMilestone['status'] = isCompleted
          ? 'Achieved'
          : isExpired
            ? 'Expired'
            : monthNumber === Math.min(8, currentLevel + 1)
              ? 'In Progress'
              : 'Locked';

        const daysRemaining = isCompleted
          ? 0
          : Number.isFinite(deadlineMs)
            ? Math.max(0, Math.ceil((deadlineMs - Date.now()) / (86400 * 1000)))
            : monthNumber * 30;

        return {
          id: String(item.id ?? `ft-m${monthNumber}`),
          monthNumber,
          month: `Month ${monthNumber}`,
          milestone: fallback?.milestone || `${targetTeamSize.toLocaleString('en-IN')} Associates`,
          reward: item.reward || item.name || fallback?.reward || '',
          secondaryBonus: fallback?.secondaryBonus,
          category: fallback?.category || 'Milestone Reward',
          image: fallback?.image || '/skyfee-product.jpg',
          value: fallback?.value || 'Milestone Bonus',
          status,
          progress,
          badge: isGiven
            ? 'Reward Given'
            : isPendingClaim
              ? 'Pending Approval'
              : isCompleted
                ? 'Claim Now'
                : `${currentTeam}/${targetTeamSize}`,
          targetTeamSize,
          currentTeamSize: currentTeam,
          requiredRank,
          requiredRankLevel: matchedRank?.level ?? reqLevel,
          daysRemaining,
          remainingSeconds: serverRemainingSeconds,
          deadlineAt,
          isExpired,
          qualificationDeadline: `Month ${monthNumber} Window`,
          claimStatus,
          dispatchDetails: item.dispatchDetails || (item.dispatchNotes ? { deliveryStatus: item.dispatchNotes } : undefined),
        };
      });

      // Continuous chain rule: if any month expired without completion, remove it and all subsequent months
      const firstExpired = rawFastTrackRewards.find((m) => m.isExpired);
      const chainBrokenAtMonth = serverBrokenMonth ?? (firstExpired ? firstExpired.monthNumber : null);
      const fastTrackRewards =
        chainBrokenAtMonth !== null
          ? rawFastTrackRewards.filter((m) => m.monthNumber < chainBrokenAtMonth)
          : rawFastTrackRewards;

      const tours: LifetimeTourItem[] = (toursRes?.data?.tours || []).map((t, idx) => {
        if (!hasRankProgress) return t;
        const reqLevel = t.requiredRankLevel || TOUR_REQUIRED_LEVELS[idx] || idx + 4;
        const targetTeamSize = t.targetTeamSize || TARGET_SIZES[reqLevel - 1] || 625;
        const isUnlocked = Boolean(t.isUnlocked) || currentLevel >= reqLevel;
        const progress = isUnlocked ? 100 : Math.min(100, Math.round((teamSize / targetTeamSize) * 100));
        const status: LifetimeTourItem['status'] = isUnlocked
          ? 'Unlocked'
          : currentLevel >= reqLevel - 1 && currentLevel >= 3
            ? 'In Progress'
            : 'Locked';
        const rawTourStatus = String(t.status || '').trim();
  const statusLooksLikeClaim = /^(claimed|requested|pending|approved|confirmed|dispatched|delivered|rejected)$/i.test(
    rawTourStatus
  );
  const claimStatus = normalizeTourClaimStatus(
    t.claimStatus ?? t.claim_status ?? (statusLooksLikeClaim ? rawTourStatus : undefined),
    isUnlocked,
    status
  );

        return {
          ...t,
          isUnlocked,
          status,
          progress,
          currentTeamSize: teamSize,
          claimStatus,
        };
      });

      const derivedHistory = Array.isArray(res.data.history)
        ? res.data.history
        : [
            ...fastTrackRewards
              .filter(
                (f) =>
                  f.claimStatus === 'Claimed' ||
                  f.claimStatus === 'Requested' ||
                  f.claimStatus === 'Approved' ||
                  f.claimStatus === 'Dispatched' ||
                  f.claimStatus === 'Delivered'
              )
              .map((f) => ({
                id: `hist-${f.id}`,
                type: 'FAST_TRACK' as const,
                rewardName: f.reward,
                category: f.category,
                qualificationPeriod: f.qualificationDeadline || f.month,
                claimedDate: f.dispatchDetails?.dispatchedAt || 'Submitted',
                status:
                  f.claimStatus === 'Delivered'
                    ? ('Delivered' as const)
                    : f.claimStatus === 'Dispatched'
                      ? ('Dispatched' as const)
                      : f.claimStatus === 'Approved'
                        ? ('Approved' as const)
                        : ('Claimed' as const),
                value: f.value,
                referenceNo: `SSH-FT-M${f.monthNumber}`,
                details: {
                  description: `${f.month} milestone reward (${f.requiredRank}).`,
                  achievedTarget: f.milestone,
                  dispatchTracking: f.dispatchDetails?.trackingNo
                    ? `${f.dispatchDetails.courier || 'Courier'} • ${f.dispatchDetails.trackingNo}`
                    : f.dispatchDetails?.deliveryStatus,
                },
              })),
            ...tours
              .filter(
                (t) =>
                  t.claimStatus === 'Claimed' ||
                  t.claimStatus === 'Requested' ||
                  t.claimStatus === 'Approved' ||
                  t.claimStatus === 'Dispatched' ||
                  t.claimStatus === 'Delivered' ||
                  t.claimStatus === 'Rejected'
              )
              .map((t) => ({
                id: `hist-tour-${t.id}`,
                type: 'LIFETIME_TOUR' as const,
                rewardName: t.destination,
                category: 'Lifetime Tour',
                destination: t.destination,
                qualificationPeriod: t.rank,
                claimedDate: t.claimedDate || 'Submitted',
                status:
                  t.claimStatus === 'Delivered'
                    ? ('Delivered' as const)
                    : t.claimStatus === 'Dispatched'
                      ? ('Dispatched' as const)
                      : t.claimStatus === 'Approved'
                        ? ('Approved' as const)
                        : t.claimStatus === 'Rejected'
                          ? ('Rejected' as const)
                          : ('Claimed' as const),
                value: t.duration,
                referenceNo: t.voucherCode || `SSH-TOUR-${t.id}`,
                details: {
                  description: `Lifetime Tour Package — ${t.destination} (${t.duration}).`,
                  achievedTarget: t.rank,
                  dispatchTracking: t.voucherCode
                    ? `Voucher: ${t.voucherCode}`
                    : t.dispatchNotes || (t.claimStatus === 'Approved' ? 'Approved • Full Access Granted' : 'Pending admin approval'),
                  notes: t.dispatchNotes,
                },
              })),
          ];

      return {
        success: true,
        data: {
          currentRank,
          currentLevel,
          directCount,
          teamSize,
          currentPeriodDaysRemaining: 30,
          activatedAt,
          chainBrokenAtMonth,
          fastTrackRewards,
          tours,
          history: derivedHistory,
          totalClaimedRewardsValue: 0,
          nextMilestone: fastTrackRewards.find((f) => f.status !== 'Achieved') || null,
          nextTour: tours.find((t) => !t.isUnlocked) || tours[0] || null,
        },
      };
    }

    return res as RewardsSummaryResponse;
  }

  async getTours(token?: string): Promise<ToursSummaryResponse> {
    const headers: Record<string, string> = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await apiClient.get<any>('/api/member/tours', { headers });
    if (!res?.success || !res.data) {
      return res as ToursSummaryResponse;
    }

    const currentLevel = Number(res.data.currentLevel ?? 0) || 0;
    const currentRank = res.data.currentRank || 'Unranked';
    const rawTours: any[] = Array.isArray(res.data.tours) ? res.data.tours : [];

    return {
      success: true,
      data: {
        tours: rawTours.map((t, idx) => normalizeTourItem(t, idx, 0, currentLevel)),
        currentRank,
        currentLevel,
      },
    };
  }

  async getMyRewards(token?: string): Promise<MyRewardsResponse> {
    const headers: Record<string, string> = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    try {
      const res = await apiClient.get<any>('/api/rewards/me', { headers });
      const list = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
      return {
        success: res?.success !== false,
        data: list,
        message: res?.message,
        error: res?.error,
      };
    } catch (err: any) {
      return {
        success: false,
        data: [],
        error: err?.message || 'Unable to fetch earned rewards.',
      };
    }
  }

  async claimReward(
    rewardId: string,
    rewardType: 'FAST_TRACK' | 'LIFETIME_TOUR' = 'FAST_TRACK',
    notes?: string,
    token?: string
  ): Promise<ClaimRewardResponse> {
    const headers: Record<string, string> = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const normalizedRewardId =
      typeof rewardId === 'string' && /^TQ-\d+-TOUR(\d+)$/i.test(rewardId)
        ? rewardId.match(/TOUR(\d+)$/i)![1]
        : rewardId;

    const res = await apiClient.post<ClaimRewardResponse>(
      '/api/member/rewards/claim',
      { rewardId: normalizedRewardId, rewardType, notes },
      { headers }
    );
    return res;
  }
}

export const rewardsLiveService = new RewardsLiveService();
