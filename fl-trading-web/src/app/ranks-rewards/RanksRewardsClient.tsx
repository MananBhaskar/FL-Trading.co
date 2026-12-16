'use client';

import React, { useState, useEffect } from 'react';
import {
  Gift,
  Compass,
  Trophy,
  Sparkles,
  CheckCircle2,
  Clock,
  ArrowRight,
  ShieldCheck,
  Plane,
  MapPin,
  Calendar,
  ChevronRight,
  AlertCircle,
  RefreshCw,
  Truck,
  PackageCheck,
  Award,
  X,
  ExternalLink,
  FileText,
  Check,
  ChevronDown,
  Lock
} from 'lucide-react';
import { MemberLayout } from '@/components/MemberLayout';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { resolveMemberRank } from '@/lib/rankUtils';
import { rewardsService } from '@/services/rewards';
import { extractErrorMessage, normalizeThrownError } from '@/lib/errorUtils';
import {
  FastTrackRewardMilestone,
  LifetimeTourItem,
  RewardHistoryItem,
  RewardsSummaryData
} from '@/types/rewards';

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

export default function FastTrackAndToursPage({ defaultTab = 'fast-track' }: { defaultTab?: 'fast-track' | 'tours' | 'history' } = {}) {
  const router = useRouter();
  const { user, setUser, accountStatus, isLoggedIn, authLoading, triggerConfetti, showToast } = useApp();

  const [activeTab, setActiveTab] = useState<'fast-track' | 'tours' | 'history'>(defaultTab);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [rewardsData, setRewardsData] = useState<RewardsSummaryData | null>(null);

  // Claim modal state
  const [claimModalOpen, setClaimModalOpen] = useState<boolean>(false);
  const [selectedRewardToClaim, setSelectedRewardToClaim] = useState<{
    id: string;
    name: string;
    type: 'FAST_TRACK' | 'LIFETIME_TOUR';
    value?: string;
  } | null>(null);
  const [claimNotes, setClaimNotes] = useState<string>('');
  const [claiming, setClaiming] = useState<boolean>(false);

  // History detail modal state
  const [detailModalOpen, setDetailModalOpen] = useState<boolean>(false);
  const [selectedHistoryItem, setSelectedHistoryItem] = useState<RewardHistoryItem | null>(null);

  // Approved tour full-access modal state
  const [selectedTourAccess, setSelectedTourAccess] = useState<LifetimeTourItem | null>(null);

  // Approved monthly reward detail modal state
  const [selectedRewardApproval, setSelectedRewardApproval] = useState<FastTrackRewardMilestone | null>(null);

  // Automatic Admin Approval notification popup (for newly approved rewards & tours)
  const [approvalPopupItems, setApprovalPopupItems] = useState<
    Array<{
      key: string;
      kind: 'FAST_TRACK' | 'LIFETIME_TOUR';
      title: string;
      subtitle: string;
      status: string;
      reference?: string;
      notes?: string;
      milestone?: FastTrackRewardMilestone;
      tour?: LifetimeTourItem;
    }>
  >([]);

  // Live descending timer state for the 8 monthly Fast-Track reward buttons
  const [nowMs, setNowMs] = useState<number | null>(null);
  const [loadedAtMs, setLoadedAtMs] = useState<number | null>(null);

  const fetchRewards = async () => {
    setLoading(true);
    setError(null);
    try {
      const [res, toursRes] = await Promise.all([
        rewardsService.getRewardsSummary(),
        rewardsService.getTours().catch(() => null),
      ]);

      if (res.success && res.data) {
        const rawTours =
          toursRes?.success && Array.isArray(toursRes.data?.tours) && toursRes.data.tours.length > 0
            ? toursRes.data.tours
            : res.data.tours || [];
        const historyItems = res.data.history || [];

        // Sync tour claimStatus from history if backend /tours endpoint hasn't reflected the claim yet
        const syncedTours = rawTours.map((tour) => {
          const alreadyHasClaim =
            tour.claimStatus === 'Claimed' ||
            tour.claimStatus === 'Requested' ||
            tour.claimStatus === 'Approved' ||
            tour.claimStatus === 'Dispatched' ||
            tour.claimStatus === 'Delivered' ||
            tour.claimStatus === 'Rejected';
          if (alreadyHasClaim) return tour;

          const matchedHistory = historyItems.find(
            (h) =>
              h.type === 'LIFETIME_TOUR' &&
              (h.id === `hist-tour-${tour.id}` ||
                (tour.rewardId && h.id === `hist-tour-${tour.rewardId}`) ||
                (h.destination && h.destination.toLowerCase() === tour.destination.toLowerCase()) ||
                (h.rewardName && h.rewardName.toLowerCase() === tour.destination.toLowerCase()))
          );
          if (!matchedHistory) return tour;

          return {
            ...tour,
            claimStatus: matchedHistory.status,
          };
        });

        const mergedData: RewardsSummaryData = {
          ...res.data,
          tours: syncedTours,
        };
        setRewardsData(mergedData);

        // Detect newly admin-approved rewards or tours and show popup
        if (typeof window !== 'undefined' && accountStatus === 'ACTIVE') {
          const storageKey = `ssh_seen_approved_rewards_${user?.id || 'member'}`;
          let seenKeys: string[] = [];
          try {
            const raw = localStorage.getItem(storageKey);
            seenKeys = raw ? JSON.parse(raw) : [];
            if (!Array.isArray(seenKeys)) seenKeys = [];
          } catch {
            seenKeys = [];
          }
          const seenSet = new Set(seenKeys);
          const newlyApproved: typeof approvalPopupItems = [];

          for (const m of res.data.fastTrackRewards || []) {
            if (m.claimStatus === 'Approved' || m.claimStatus === 'Dispatched' || m.claimStatus === 'Delivered') {
              const key = `ft:${m.id}:${m.claimStatus}`;
              if (!seenSet.has(key)) {
                newlyApproved.push({
                  key,
                  kind: 'FAST_TRACK',
                  title: m.reward,
                  subtitle: `${m.month} • ${m.requiredRank || 'Milestone Reward'}`,
                  status: m.claimStatus,
                  reference: m.dispatchDetails?.trackingNo
                    ? `${m.dispatchDetails.courier || 'Courier'} • ${m.dispatchDetails.trackingNo}`
                    : m.dispatchDetails?.courier,
                  notes: m.dispatchDetails?.deliveryStatus,
                  milestone: m,
                });
              }
            }
          }

          for (const t of syncedTours) {
            if (t.claimStatus === 'Approved' || t.claimStatus === 'Dispatched' || t.claimStatus === 'Delivered') {
              const key = `tour:${t.id}:${t.claimStatus}`;
              if (!seenSet.has(key)) {
                newlyApproved.push({
                  key,
                  kind: 'LIFETIME_TOUR',
                  title: t.destination,
                  subtitle: `${t.rank} • ${t.duration}`,
                  status: t.claimStatus,
                  reference: t.voucherCode ? `Voucher: ${t.voucherCode}` : undefined,
                  notes: t.dispatchNotes,
                  tour: t,
                });
              }
            }
          }

          if (newlyApproved.length > 0) {
            setApprovalPopupItems(newlyApproved);
            triggerConfetti();
          }
        }
      } else if (toursRes?.success && toursRes.data) {
        setRewardsData({
          currentRank: toursRes.data.currentRank || 'Unranked',
          currentLevel: toursRes.data.currentLevel || 0,
          directCount: 0,
          teamSize: 0,
          currentPeriodDaysRemaining: 30,
          fastTrackRewards: [],
          tours: toursRes.data.tours || [],
          history: [],
          totalClaimedRewardsValue: 0,
          nextMilestone: null,
          nextTour: toursRes.data.tours?.[0] || null,
        });
      } else {
        setError(extractErrorMessage(res, 'Failed to load rewards data.'));
      }
    } catch (err: any) {
      setError(normalizeThrownError(err, 'Unable to connect to rewards service. Please check network.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (authLoading) return;
    if (!isLoggedIn) {
      setLoading(false);
      return;
    }
    fetchRewards();
  }, [authLoading, isLoggedIn]);

  const handleOpenClaimModal = (id: string, name: string, type: 'FAST_TRACK' | 'LIFETIME_TOUR', value?: string) => {
    if (accountStatus !== 'ACTIVE') {
      showToast('Activation Required: Please purchase your ₹1,500 Starter Kit to qualify and claim rewards.', 'warning');
      router.push('/activation');
      return;
    }
    setSelectedRewardToClaim({ id, name, type, value });
    setClaimNotes('');
    setClaimModalOpen(true);
  };

  const handleConfirmClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRewardToClaim) return;

    setClaiming(true);
    try {
      const res = await rewardsService.claimReward(
        selectedRewardToClaim.id,
        selectedRewardToClaim.type,
        claimNotes
      );

      if (res.success) {
        showToast(res.message || 'Reward claim request submitted successfully!', 'success');
        triggerConfetti();
        setClaimModalOpen(false);
        if (selectedRewardToClaim.type === 'LIFETIME_TOUR') {
          setRewardsData((prev) =>
            prev
              ? {
                  ...prev,
                  tours: prev.tours.map((t) =>
                    t.id === selectedRewardToClaim.id || t.rewardId === selectedRewardToClaim.id
                      ? { ...t, claimStatus: 'Claimed' }
                      : t
                  ),
                }
              : prev
          );
        }
        // Refresh rewards and history
        await fetchRewards();
      } else {
        showToast(extractErrorMessage(res, 'Failed to submit reward claim. Please try again.'), 'error');
      }
    } catch (err: any) {
      showToast(normalizeThrownError(err, 'Error communicating with claim desk.'), 'error');
    } finally {
      setClaiming(false);
    }
  };

  const isInactive = accountStatus !== 'ACTIVE';

  const rawFastTrackList = rewardsData?.fastTrackRewards || [];
  const rawToursList = rewardsData?.tours || [];
  const rawHistoryList = rewardsData?.history || [];

  // When unactivated, zero out personal metrics & lock milestones
  const fastTrackList = isInactive
    ? rawFastTrackList.map(m => ({
      ...m,
      status: 'Locked' as const,
      claimStatus: 'Not Eligible' as const,
      progress: 0,
      currentTeamSize: 0,
      daysRemaining: undefined,
      dispatchDetails: undefined,
    }))
    : rawFastTrackList;

  const toursList = isInactive
    ? rawToursList.map(t => ({
      ...t,
      isUnlocked: false,
      status: 'Locked' as const,
      claimStatus: 'Not Eligible' as const,
      progress: 0,
    }))
    : rawToursList;

  const [historyGroupFilter, setHistoryGroupFilter] = useState<'all' | 'FAST_TRACK' | 'LIFETIME_TOUR'>('all');

  const isClaimedStatus = (claimStatus: string) =>
    ['Requested', 'Claimed', 'Approved', 'Dispatched', 'Delivered', 'Rejected'].includes(claimStatus);

  const monthlyEarnedHistory: RewardHistoryItem[] = isInactive
    ? []
    : fastTrackList
        .filter((f) => isClaimedStatus(f.claimStatus))
        .map((f) => {
          const existing = rawHistoryList.find(
            (h) =>
              h.type === 'FAST_TRACK' &&
              (h.id === `hist-${f.id}` || h.referenceNo === `SSH-FT-M${f.monthNumber}` || h.rewardName === f.reward)
          );
          if (existing) return existing;
          return {
            id: `hist-${f.id}`,
            type: 'FAST_TRACK' as const,
            rewardName: f.reward,
            category: f.category || 'Milestone Reward',
            qualificationPeriod: f.qualificationDeadline || f.month,
            claimedDate:
              f.claimStatus === 'Eligible'
                ? 'Ready to Claim'
                : f.dispatchDetails?.dispatchedAt || 'Submitted',
            status:
              f.claimStatus === 'Delivered'
                ? ('Delivered' as const)
                : f.claimStatus === 'Dispatched'
                  ? ('Dispatched' as const)
                  : f.claimStatus === 'Approved'
                    ? ('Approved' as const)
                    : f.claimStatus === 'Eligible'
                      ? ('Eligible' as any)
                      : ('Claimed' as const),
            value: f.value,
            referenceNo: `SSH-FT-M${f.monthNumber}`,
            details: {
              description: `${f.month} milestone reward (${f.requiredRank || 'Leadership Milestone'}).`,
              achievedTarget: f.milestone,
              dispatchTracking: f.dispatchDetails?.trackingNo
                ? `${f.dispatchDetails.courier || 'Courier'} • ${f.dispatchDetails.trackingNo}`
                : f.dispatchDetails?.deliveryStatus,
            },
          };
        });

  const tourEarnedHistory: RewardHistoryItem[] = isInactive
    ? []
    : toursList
        .filter((t) => isClaimedStatus(t.claimStatus))
        .map((t) => {
          const existing = rawHistoryList.find(
            (h) =>
              h.type === 'LIFETIME_TOUR' &&
              (h.id === `hist-tour-${t.id}` ||
                (t.rewardId && h.id === `hist-tour-${t.rewardId}`) ||
                h.destination === t.destination ||
                h.rewardName === t.destination)
          );
          if (existing) return existing;
          return {
            id: `hist-tour-${t.id}`,
            type: 'LIFETIME_TOUR' as const,
            rewardName: t.destination,
            category: 'Lifetime Tour',
            destination: t.destination,
            qualificationPeriod: t.rank,
            claimedDate:
              t.claimStatus === 'Eligible' ? 'Ready to Claim' : t.claimedDate || 'Submitted',
            status:
              t.claimStatus === 'Delivered'
                ? ('Delivered' as const)
                : t.claimStatus === 'Dispatched'
                  ? ('Dispatched' as const)
                  : t.claimStatus === 'Approved'
                    ? ('Approved' as const)
                    : t.claimStatus === 'Rejected'
                      ? ('Rejected' as const)
                      : t.claimStatus === 'Eligible'
                        ? ('Eligible' as any)
                        : ('Claimed' as const),
            value: t.duration,
            referenceNo: t.voucherCode || `SSH-TOUR-${t.id}`,
            details: {
              description: `Lifetime Tour Package — ${t.destination} (${t.duration}).`,
              achievedTarget: t.rank,
              dispatchTracking: t.voucherCode
                ? `Voucher: ${t.voucherCode}`
                : t.dispatchNotes ||
                  (t.claimStatus === 'Approved'
                    ? 'Approved • Full Access Granted'
                    : t.claimStatus === 'Eligible'
                      ? 'Unlocked • Ready to Claim'
                      : 'Pending admin approval'),
              notes: t.dispatchNotes,
            },
          };
        });

  const historyList = isInactive ? [] : [...monthlyEarnedHistory, ...tourEarnedHistory];

  const {
    level: currentLevel,
    isRanked: isResolvedRanked,
    matchedRank: resolvedMatchedRank,
    displayTitle: resolvedRankTitle,
  } = resolveMemberRank({
    isInactive,
    rankName: rewardsData?.currentRank || user?.rank,
    officialLevel: rewardsData?.currentLevel,
    directCount: isInactive ? 0 : (rewardsData?.directCount ?? user?.directCount ?? 0),
  });
  const currentRank = isInactive ? 'Pending Kit Activation' : resolvedRankTitle;
  const directCount = isInactive ? 0 : (rewardsData?.directCount ?? 0);

  useEffect(() => {
    if (isInactive || !rewardsData || !isResolvedRanked || !resolvedMatchedRank) return;
    if (user?.rank !== resolvedRankTitle || user?.level !== resolvedMatchedRank.level) {
      setUser((prev: any) => ({
        ...prev,
        rank: resolvedRankTitle,
        level: resolvedMatchedRank.level,
      }));
    }
  }, [isInactive, rewardsData, isResolvedRanked, resolvedMatchedRank, resolvedRankTitle, user?.rank, user?.level, setUser]);
  const teamSize = isInactive ? 0 : (rewardsData?.teamSize ?? 0);
  const daysRemaining = isInactive ? 0 : (rewardsData?.currentPeriodDaysRemaining ?? 0);
  const rewardsWonCount = isInactive
    ? 0
    : fastTrackList.filter(
        (m) =>
          m.status === 'Achieved' ||
          m.claimStatus === 'Claimed' ||
          m.claimStatus === 'Delivered' ||
          m.claimStatus === 'Approved' ||
          m.claimStatus === 'Dispatched' ||
          currentLevel >= m.monthNumber
      ).length +
      toursList.filter(
        (t) =>
          t.claimStatus === 'Approved' ||
          t.claimStatus === 'Dispatched' ||
          t.claimStatus === 'Delivered'
      ).length;
  const currentGoingMonth = Math.min(8, (isInactive ? 0 : currentLevel) + 1);

  // Tick live countdown every second synced to server deadlines (deadlineAt / remainingSeconds)
  useEffect(() => {
    const now = Date.now();
    setLoadedAtMs(now);
    setNowMs(now);

    const interval = setInterval(() => {
      setNowMs(Date.now());
    }, 1000);

    return () => clearInterval(interval);
  }, [rewardsData]);

  const getMonthlyRemainingDays = (milestone: FastTrackRewardMilestone): number => {
    if (isInactive) {
      return milestone.monthNumber * 30;
    }
    if (typeof milestone.daysRemaining === 'number' && milestone.daysRemaining > 0) {
      return milestone.daysRemaining;
    }
    const baseDays = daysRemaining > 0 ? daysRemaining : 30;
    return baseDays + Math.max(0, milestone.monthNumber - currentGoingMonth) * 30;
  };

  const getMonthlyRemainingSeconds = (milestone: FastTrackRewardMilestone): number => {
    if (!isInactive && milestone.deadlineAt) {
      const deadlineMs = Date.parse(milestone.deadlineAt);
      if (Number.isFinite(deadlineMs)) {
        const refNow = nowMs ?? Date.now();
        return Math.max(0, Math.floor((deadlineMs - refNow) / 1000));
      }
    }

    const elapsedSec =
      !isInactive && loadedAtMs !== null && nowMs !== null
        ? Math.max(0, Math.floor((nowMs - loadedAtMs) / 1000))
        : 0;

    if (!isInactive && typeof milestone.remainingSeconds === 'number') {
      return Math.max(0, milestone.remainingSeconds - elapsedSec);
    }

    const totalDays = getMonthlyRemainingDays(milestone);
    return Math.max(0, totalDays * 86400 - elapsedSec);
  };

  const getMonthlyCountdownParts = (milestone: FastTrackRewardMilestone) => {
    const totalSeconds = getMonthlyRemainingSeconds(milestone);

    const d = Math.floor(totalSeconds / 86400);
    const h = Math.floor((totalSeconds % 86400) / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    const pad = (n: number) => String(n).padStart(2, '0');
    return {
      d: String(d),
      h: pad(h),
      mins: pad(mins),
      secs: pad(secs),
    };
  };

  const isMilestoneCompleted = (m: FastTrackRewardMilestone): boolean =>
    m.status === 'Achieved' ||
    m.claimStatus === 'Eligible' ||
    m.claimStatus === 'Claimed' ||
    m.claimStatus === 'Requested' ||
    m.claimStatus === 'Delivered' ||
    m.claimStatus === 'Approved' ||
    m.claimStatus === 'Dispatched' ||
    (!isInactive && currentLevel >= m.monthNumber && !m.isExpired);

  // Continuous chain filter: if any incomplete month expires (server flag or live countdown hits 0), hide it and all remaining months
  const firstBrokenMilestone = !isInactive
    ? fastTrackList.find((m) => {
        if (isMilestoneCompleted(m)) return false;
        if (
          m.isExpired ||
          m.status === 'Expired' ||
          m.status === 'Forfeited' ||
          m.claimStatus === 'Expired' ||
          m.claimStatus === 'Forfeited'
        ) {
          return true;
        }
        if (m.deadlineAt || typeof m.remainingSeconds === 'number') {
          return getMonthlyRemainingSeconds(m) <= 0;
        }
        return false;
      })
    : undefined;

  const brokenChainMonth =
    !isInactive
      ? rewardsData?.chainBrokenAtMonth ?? (firstBrokenMilestone ? firstBrokenMilestone.monthNumber : null)
      : null;

  const visibleFastTrackList =
    !isInactive && brokenChainMonth !== null
      ? fastTrackList.filter((m) => m.monthNumber < brokenChainMonth)
      : fastTrackList;

  const renderCountdownBadge = (milestone: FastTrackRewardMilestone, variant: 'active' | 'locked') => {
    const { d, h, mins, secs } = getMonthlyCountdownParts(milestone);
    const isActiveVariant = variant === 'active';

    return (
      <span
        className={`relative z-10 inline-flex items-center gap-1.5 font-mono text-[11px] font-black px-2 py-0.5 rounded-lg border tabular-nums whitespace-nowrap ${isActiveVariant
            ? 'text-[#04433d] bg-white/90 border-teal-200/90 shadow-2xs'
            : 'text-slate-700 bg-white border-slate-200/90 shadow-2xs'
          }`}
      >
        <span className="relative flex h-1.5 w-1.5 shrink-0">
          <span
            className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isActiveVariant ? 'bg-[#14b8a6]' : 'bg-amber-400'
              }`}
          />
          <span
            className={`relative inline-flex rounded-full h-1.5 w-1.5 ${isActiveVariant ? 'bg-[#0d9488]' : 'bg-amber-500'
              }`}
          />
        </span>
        <span>
          {d}d {h}h {mins}m{' '}
          <span
            key={secs}
            className={`inline-block animate-timer-tick ${isActiveVariant ? 'text-[#0d9488]' : 'text-amber-700'
              }`}
          >
            {secs}s
          </span>
        </span>
      </span>
    );
  };

  // Next Tour calculation
  const nextTour = rewardsData?.nextTour || toursList[0];

  return (
    <MemberLayout
      title="Rewards & Tours"
    >
      <div className="-mt-3 space-y-6 animate-fadeIn pb-12">

        {/* Top Summary Banner (Minimal) */}
        <div className="bg-gradient-to-r from-[#01221f] via-[#04433d] to-[#087f75] rounded-2xl p-4 sm:p-6 border border-[#14b8a6]/40 text-white shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 -mt-10 -mr-10 w-80 h-80 bg-radial from-[#14b8a6]/20 to-transparent rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                  {currentRank}
                </h1>
                <span className={`text-xs font-extrabold px-3 py-0.5 rounded-full text-white shadow ${isInactive ? 'bg-amber-500' : 'bg-[#14b8a6]'}`}>
                  {isInactive ? 'Not Active' : `Level ${currentLevel}`}
                </span>
              </div>
              <p className="text-teal-100/90 text-xs sm:text-sm max-w-lg">
                Earn gifts and lifetime tours as your team grows.
              </p>
            </div>

            {/* Important Metrics Only */}
            <div className="grid grid-cols-3 gap-2 sm:gap-2.5 w-full lg:w-auto">
              <div className="bg-white/10 backdrop-blur-md rounded-xl px-2.5 sm:px-4 py-2.5 sm:py-3 border border-teal-500/30 text-center">
                <span className="text-[10px] uppercase font-bold text-teal-200 block">Direct Joins</span>
                <span className="text-lg sm:text-xl font-black text-white">{directCount}</span>
              </div>

              <div className="bg-white/10 backdrop-blur-md rounded-xl px-2.5 sm:px-4 py-2.5 sm:py-3 border border-teal-500/30 text-center">
                <span className="text-[10px] uppercase font-bold text-teal-200 block">Total Team</span>
                <span className="text-lg sm:text-xl font-black text-white">{teamSize}</span>
              </div>

              <div className="bg-white/10 backdrop-blur-md rounded-xl px-2.5 sm:px-4 py-2.5 sm:py-3 border border-teal-500/30 text-center">
                <span className="text-[10px] uppercase font-bold text-teal-200 block">Rewards Won</span>
                <span className="text-lg sm:text-xl font-black text-white">{rewardsWonCount}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Section Navigation Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div className="flex items-center gap-2 bg-slate-100 p-1.5 rounded-2xl border border-slate-200/80">
            <button
              onClick={() => setActiveTab('fast-track')}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${activeTab === 'fast-track'
                  ? 'bg-gradient-to-r from-[#04433d] to-[#0d9488] text-white shadow-md'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                }`}
            >
              <Gift className="w-4 h-4" />
              <span>Milestone Rewards</span>
            </button>

            <button
              onClick={() => setActiveTab('tours')}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${activeTab === 'tours'
                  ? 'bg-gradient-to-r from-[#04433d] to-[#0d9488] text-white shadow-md'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                }`}
            >
              <Compass className="w-4 h-4" />
              <span>Lifetime Tours</span>
            </button>

            <button
              onClick={() => setActiveTab('history')}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${activeTab === 'history'
                  ? 'bg-gradient-to-r from-[#04433d] to-[#0d9488] text-white shadow-md'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                }`}
            >
              <Clock className="w-4 h-4" />
              <span>Rewards Earned ({historyList.length})</span>
            </button>
          </div>

          <button
            onClick={fetchRewards}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 transition-all shadow-sm cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-[#0d9488] ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh Ledger</span>
          </button>
        </div>

        {/* Loading State Skeleton */}
        {loading && (
          <div className="space-y-6 animate-pulse">
            <div className="h-28 bg-slate-200 rounded-3xl" />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map(n => (
                <div key={n} className="h-80 bg-slate-200 rounded-3xl" />
              ))}
            </div>
          </div>
        )}

        {/* Error State with Retry */}
        {!loading && error && (
          <div className="p-8 rounded-3xl bg-red-50 border border-red-200 text-center space-y-4">
            <AlertCircle className="w-12 h-12 text-red-500 mx-auto" />
            <div className="space-y-1">
              <h3 className="text-lg font-bold text-red-900">Unable to Load Rewards</h3>
              <p className="text-xs text-red-600 max-w-md mx-auto">{error}</p>
            </div>
            <button
              onClick={fetchRewards}
              className="px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold transition-all shadow-md cursor-pointer"
            >
              Try Again
            </button>
          </div>
        )}

        {/* TAB 1: FAST-TRACK REWARDS */}
        {!loading && !error && activeTab === 'fast-track' && (
          <div className="space-y-10">

            {isInactive && (
              <div className="p-4 sm:p-5 rounded-2xl bg-amber-50 border border-amber-300 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-slate-800">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-200/80 text-amber-800 flex items-center justify-center shrink-0">
                    <Lock className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-black text-amber-950">Rewards Locked • Activate Your Kit First</h4>
                    <p className="text-[11px] text-amber-800">
                      Buy the Starter Kit to unlock your account and start earning these gifts.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => router.push('/activation')}
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap shadow-sm"
                >
                  Activate Kit
                </button>
              </div>
            )}


            {/* 8-Month Detailed Cards Grid */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-black text-slate-900">
                    Monthly Gift Rewards
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Reach each star level to unlock these gifts.
                  </p>
                </div>
              </div>

              {visibleFastTrackList.length === 0 ? (
                <div className="p-10 text-center bg-white rounded-3xl border border-slate-200 space-y-2">
                  <Gift className="w-10 h-10 text-slate-300 mx-auto" />
                  <h4 className="text-base font-extrabold text-slate-700">
                    {brokenChainMonth !== null
                      ? 'Fast-Track Monthly Chain Ended'
                      : 'No Milestone Rewards Configured Yet'}
                  </h4>
                  <p className="text-xs text-slate-500 max-w-md mx-auto">
                    {brokenChainMonth !== null
                      ? `Month ${brokenChainMonth} was not completed before its countdown ended, so remaining monthly chain gifts are no longer active. You can still unlock Lifetime Tours and Rank Income.`
                      : 'Physical milestone rewards published from the admin catalog will appear here automatically.'}
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {visibleFastTrackList.map((m) => {
                      const isRewardGiven =
                        !isInactive &&
                        (m.claimStatus === 'Approved' ||
                          m.claimStatus === 'Dispatched' ||
                          m.claimStatus === 'Delivered');
                      const isPendingApproval =
                        !isInactive &&
                        (m.claimStatus === 'Claimed' || m.claimStatus === 'Requested');
                      const isAchieved = isMilestoneCompleted(m);
                      const isCurrentMonth = !isInactive && !isAchieved && m.monthNumber === currentGoingMonth;
                      const isLocked = !isAchieved && !isCurrentMonth;

                      return (
                        <div
                          key={m.id}
                          className={`bg-white rounded-2xl border border-t-4 transition-all duration-300 flex flex-col justify-between overflow-hidden shadow-md hover:shadow-xl hover:-translate-y-1 ${isAchieved
                              ? 'border-emerald-200 border-t-emerald-500 ring-1 ring-emerald-400/20'
                              : isCurrentMonth
                                ? 'border-teal-200 border-t-[#0d9488] ring-2 ring-[#14b8a6]/30 shadow-teal-900/10'
                                : 'border-slate-200/90 border-t-slate-300 hover:border-slate-300'
                            }`}
                        >
                          {/* Top Card Image & Category Header */}
                          <div className="relative h-48 bg-slate-100 overflow-hidden group">
                            <img
                              src={m.image || (m.reward.toLowerCase().includes('dinner') ? '/dinner-set.jpg' : '/skyfee-product.jpg')}
                              alt={m.reward}
                              loading="lazy"
                              decoding="async"
                              onError={(e) => {
                                const target = e.currentTarget;
                                if (m.reward.toLowerCase().includes('dinner') || m.monthNumber === 3) {
                                  target.src = '/dinner-set.jpg';
                                } else {
                                  target.src = '/skyfee-product.jpg';
                                }
                              }}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                            {/* Top Badges */}
                            <div className="absolute top-3 left-3">
                              <span className="px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-white font-extrabold text-[10px] tracking-wider uppercase border border-white/20 flex items-center gap-1">
                                {isLocked && <Lock className="w-2.5 h-2.5 text-slate-300" />}
                                <span>{m.month}</span>
                              </span>
                            </div>

                            {/* Bottom Tag */}
                            <div className="absolute bottom-3 left-3 right-3">
                              <span className="text-[10px] font-bold text-teal-300 block uppercase tracking-wider">
                                {m.category}
                              </span>
                              <h4 className="text-sm font-extrabold text-white leading-tight line-clamp-1">
                                {m.reward}
                              </h4>
                            </div>
                          </div>

                          {/* Card Body */}
                          <div className="p-5 space-y-4 flex-1 flex flex-col justify-between">
                            <div className="space-y-3">
                              {/* Rank Requirement (Rank-based, no team counts, no progress bar) */}
                              <div className="space-y-2 py-1">
                                <div className="flex items-center justify-between text-xs">
                                  <span className="text-slate-500 font-bold">Need Level:</span>
                                  <span className="font-extrabold text-[#0d9488] bg-teal-50 px-2.5 py-1 rounded-xl border border-teal-200/80">
                                    {m.requiredRank || MONTH_RANKS[m.monthNumber] || 'Star Leader'}
                                  </span>
                                </div>
                              </div>

                              {/* Dispatch & Courier Info (if dispatched/delivered) */}
                              {m.dispatchDetails && (
                                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-[11px] space-y-1">
                                  {m.dispatchDetails.courier && (
                                    <div className="flex items-center gap-1.5 text-slate-700 font-extrabold">
                                      <Truck className="w-3.5 h-3.5 text-[#0d9488]" />
                                      <span>{m.dispatchDetails.courier}</span>
                                    </div>
                                  )}
                                  {m.dispatchDetails.trackingNo && (
                                    <p className="text-slate-500 text-[10px] truncate">
                                      AWB: <span className="font-mono text-slate-800 font-bold">{m.dispatchDetails.trackingNo}</span>
                                    </p>
                                  )}
                                  {m.dispatchDetails.deliveryStatus && (
                                    <p className="text-emerald-700 font-bold text-[10px]">
                                      {m.dispatchDetails.deliveryStatus}
                                    </p>
                                  )}
                                </div>
                              )}
                            </div>

                            {/* Card Action / Status Footer */}
                            <div className="pt-3 border-t border-slate-100">
                              {isRewardGiven ? (
                                <button
                                  type="button"
                                  onClick={() => setSelectedRewardApproval(m)}
                                  className="w-full py-2.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 hover:border-emerald-400 rounded-xl text-xs font-black text-center flex items-center justify-center gap-1.5 shadow-2xs transition-all cursor-pointer"
                                >
                                  <PackageCheck className="w-4 h-4 text-emerald-600" />
                                  <span>
                                    {m.claimStatus === 'Delivered'
                                      ? 'Reward Delivered!'
                                      : m.claimStatus === 'Dispatched'
                                        ? 'Reward Given (Dispatched)'
                                        : 'Admin Approved • View Details'}
                                  </span>
                                </button>
                              ) : isPendingApproval ? (
                                <div className="w-full py-2.5 bg-amber-50 text-amber-800 border border-amber-300 rounded-xl text-xs font-black text-center flex items-center justify-center gap-1.5 shadow-2xs">
                                  <Clock className="w-4 h-4 text-amber-600" />
                                  <span>Pending Admin Approval</span>
                                </div>
                              ) : isAchieved ? (
                                <button
                                  type="button"
                                  onClick={() => handleOpenClaimModal(m.id, m.reward, 'FAST_TRACK', m.value)}
                                  className="w-full py-2.5 px-3 bg-gradient-to-r from-[#0d9488] to-[#14b8a6] hover:from-[#04433d] hover:to-[#0d9488] text-white rounded-xl text-xs font-black text-center flex items-center justify-center gap-1.5 shadow-md shadow-teal-900/15 transition-all cursor-pointer"
                                >
                                  <Gift className="w-4 h-4" />
                                  <span>Claim Now</span>
                                </button>
                              ) : isCurrentMonth ? (
                                <div className="relative overflow-hidden w-full py-2.5 px-3 bg-teal-50 text-teal-800 border border-teal-200 rounded-xl text-xs font-bold flex items-center justify-between gap-2 ring-1 ring-teal-400/30">
                                  <span className="pointer-events-none absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-teal-200/40 to-transparent animate-shimmer" />
                                  <span className="relative z-10 flex items-center gap-1.5 shrink-0">
                                    <Clock className="w-4 h-4 text-[#0d9488] animate-pulse" />
                                    <span>In Progress</span>
                                  </span>
                                  {renderCountdownBadge(m, 'active')}
                                </div>
                              ) : (
                                <div className="relative overflow-hidden w-full py-2.5 px-3 bg-slate-100 text-slate-600 border border-slate-200 rounded-xl text-xs font-bold flex items-center justify-between gap-2">
                                  <span className="pointer-events-none absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/70 to-transparent animate-shimmer" />
                                  <span className="relative z-10 flex items-center gap-1.5 shrink-0">
                                    <Lock className="w-3.5 h-3.5 text-slate-400" />
                                    <span>Locked</span>
                                  </span>
                                  {renderCountdownBadge(m, 'locked')}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {brokenChainMonth !== null && (
                    <div className="p-4 rounded-2xl bg-slate-100 border border-slate-200 flex items-center gap-3 text-xs text-slate-600">
                      <AlertCircle className="w-4 h-4 text-slate-500 shrink-0" />
                      <span>
                        <strong>Month {brokenChainMonth}</strong> timer expired before completion, so Month {brokenChainMonth} and subsequent chain rewards are no longer active. Completed rewards above remain available.
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: LIFETIME TOURS */}
        {!loading && !error && activeTab === 'tours' && (
          <div className="space-y-8">

            {isInactive && (
              <div className="p-4 sm:p-5 rounded-2xl bg-amber-50 border border-amber-300 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-slate-800">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-200/80 text-amber-800 flex items-center justify-center shrink-0">
                    <Lock className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-black text-amber-950">Lifetime Tours Locked • Activation Required</h4>
                    <p className="text-[11px] text-amber-800">
                      Zero-expiration company-paid tour bonanzas unlock from Level 4 (Ruby Leader) once your ₹1,500 Starter Kit is activated.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => router.push('/activation')}
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap shadow-sm"
                >
                  Activate Starter Kit
                </button>
              </div>
            )}

            {/* 5 Lifetime Tours Grid */}
            <div className="space-y-5">
              <div>
                <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                  {toursList.length > 0 ? `${toursList.length} Free Lifetime Tour Packages` : 'Free Lifetime Tour Packages'}
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 mt-1">
                  Unlock company-paid trips as you grow your rank — once unlocked, they never expire.
                </p>
              </div>

              {toursList.length === 0 ? (
                <div className="p-10 text-center bg-white rounded-3xl border border-slate-200 space-y-2">
                  <Compass className="w-10 h-10 text-slate-300 mx-auto" />
                  <h4 className="text-base font-extrabold text-slate-700">No Lifetime Tour Packages Available Yet</h4>
                  <p className="text-xs text-slate-500 max-w-md mx-auto">
                    Free national and international tour packages added by the admin will show up here automatically.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
                  {toursList.map((tour, idx) => {
                    const tourReqLevel = tour.requiredRankLevel || (
                      tour.rank.toLowerCase().includes('ruby') ? 4 :
                        tour.rank.toLowerCase().includes('platinum') ? 5 :
                          tour.rank.toLowerCase().includes('diamond') ? 6 :
                            tour.rank.toLowerCase().includes('crown') ? 7 :
                              tour.rank.toLowerCase().includes('king') ? 8 : 4 + idx
                    );
                    const isTourApproved =
                      !isInactive &&
                      (tour.claimStatus === 'Approved' ||
                        tour.claimStatus === 'Dispatched' ||
                        tour.claimStatus === 'Delivered');
                    const isTourPendingApproval =
                      !isInactive &&
                      !isTourApproved &&
                      (tour.claimStatus === 'Claimed' || tour.claimStatus === 'Requested');
                    const isTourRejected = !isInactive && tour.claimStatus === 'Rejected';
                    const isTourQualified =
                      !isInactive &&
                      !isTourApproved &&
                      !isTourPendingApproval &&
                      (tour.isUnlocked || tour.status === 'Unlocked' || currentLevel >= tourReqLevel);
                    const isTourInProgress =
                      !isInactive &&
                      !isTourApproved &&
                      !isTourPendingApproval &&
                      !isTourQualified &&
                      ((currentLevel >= 4 && tourReqLevel === currentLevel + 1) ||
                        (currentLevel === 3 && tourReqLevel === 4));
                    const isTourLocked =
                      !isTourApproved && !isTourPendingApproval && !isTourQualified && !isTourInProgress;
                    const rankShortName = tour.rank.split('(')[0].trim();

                    return (
                      <div
                        key={tour.id}
                        className={`group/card bg-white rounded-3xl border shadow-sm hover:-translate-y-1.5 hover:shadow-xl hover:shadow-teal-900/10 transition-all duration-300 flex flex-col justify-between overflow-hidden ${isTourApproved
                            ? 'border-emerald-300 ring-1 ring-emerald-400/30'
                            : isTourPendingApproval
                              ? 'border-amber-300 ring-1 ring-amber-400/30'
                              : isTourQualified || isTourInProgress
                                ? 'border-[#14b8a6] ring-2 ring-[#14b8a6]/25'
                                : 'border-slate-200/90 hover:border-teal-200'
                          }`}
                      >
                        {/* Tour Image Banner */}
                        <div className="relative h-56 bg-slate-900 overflow-hidden">
                          <img
                            src={tour.image}
                            alt={tour.destination}
                            loading="lazy"
                            decoding="async"
                            className={`w-full h-full object-cover group-hover/card:scale-105 transition-transform duration-700 ${isTourLocked ? 'grayscale-[15%]' : ''}`}
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-900/35 to-black/25" />

                          {/* Top Rank & Duration Badges */}
                          <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
                            <span className={`px-3 py-1.5 rounded-full text-white font-black text-xs border flex items-center gap-1.5 shadow-sm ${isTourApproved
                                ? 'bg-emerald-600/90 border-emerald-300/40 backdrop-blur-md'
                                : isTourPendingApproval
                                  ? 'bg-amber-600/90 border-amber-300/40 backdrop-blur-md'
                                  : isTourQualified || isTourInProgress
                                    ? 'bg-teal-700/90 border-teal-300/40 backdrop-blur-md'
                                    : 'bg-slate-950/65 backdrop-blur-md border-white/20'
                              }`}>
                              {isTourLocked ? <Lock className="w-3 h-3 text-slate-300" /> : <Trophy className="w-3 h-3 text-amber-300" />}
                              <span>{tour.rank}</span>
                            </span>
                            <span className="px-3 py-1.5 rounded-full bg-gradient-to-r from-[#0d9488] to-teal-500 text-white font-extrabold text-xs shadow-md shadow-teal-950/30 flex items-center gap-1.5">
                              <Clock className="w-3 h-3 text-teal-100" />
                              <span>{tour.duration}</span>
                            </span>
                          </div>

                          {/* Bottom Destination Title */}
                          <div className="absolute bottom-4 left-4 right-4 space-y-1.5">
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-[10px] font-extrabold text-[#5eead4] uppercase tracking-wider">
                              <Plane className="w-3 h-3" />
                              <span>{tour.type}</span>
                            </span>
                            <h4 className="text-2xl font-black text-white leading-tight tracking-tight drop-shadow-sm">
                              {tour.destination}
                            </h4>
                          </div>
                        </div>

                        {/* Tour Content */}
                        <div className="p-5 sm:p-6 space-y-4 flex-1 flex flex-col justify-between">
                          <div className="space-y-4">
                            {/* Criteria Badge - Rank Based */}
                            <div className="p-3.5 bg-gradient-to-r from-teal-50 via-emerald-50/60 to-teal-50 rounded-2xl border border-teal-200/80 flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <div className="w-7 h-7 rounded-xl bg-white border border-teal-200/80 flex items-center justify-center shadow-2xs">
                                  <Award className="w-4 h-4 text-[#0d9488]" />
                                </div>
                                <span className="font-bold text-slate-600 text-[11px] uppercase tracking-wide">
                                  Rank Needed
                                </span>
                              </div>
                              <span className="font-black text-[#0d9488] text-sm">
                                {tour.rank}
                              </span>
                            </div>

                            {/* Highlights List */}
                            <div className="space-y-2.5">
                              <span className="text-[11px] font-black text-slate-400 uppercase tracking-wider block">
                                What&apos;s Included
                              </span>
                              <ul className="space-y-2">
                                {tour.highlights.map((h, i) => (
                                  <li key={i} className="text-xs font-medium text-slate-700 flex items-start gap-2.5">
                                    <span className="w-4 h-4 rounded-full bg-teal-50 border border-teal-200 flex items-center justify-center shrink-0 mt-0.5">
                                      <Check className="w-2.5 h-2.5 text-[#0d9488]" />
                                    </span>
                                    <span>{h}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>

                            <div className="flex items-center justify-between text-xs pt-2 border-t border-dashed border-slate-200">
                              <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700">
                                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                                <span>Never Expires</span>
                              </span>
                              <span className="font-bold text-slate-700">{tour.duration} • Lifetime</span>
                            </div>
                            {/* Tour Voucher / Approval Info (when approved or rejected) */}
                            {isTourApproved && (tour.voucherCode || tour.dispatchNotes) && (
                              <div className="p-3 rounded-2xl bg-emerald-50/80 border border-emerald-200 text-[11px] space-y-1">
                                {tour.voucherCode && (
                                  <div className="flex items-center justify-between gap-2 text-emerald-900 font-extrabold">
                                    <span>Tour Voucher:</span>
                                    <span className="font-mono bg-white px-2 py-0.5 rounded-lg border border-emerald-200">{tour.voucherCode}</span>
                                  </div>
                                )}
                                {tour.dispatchNotes && (
                                  <p className="text-emerald-800 font-medium leading-snug">{tour.dispatchNotes}</p>
                                )}
                              </div>
                            )}

                            {isTourRejected && (
                              <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-[11px] text-rose-800 font-semibold">
                                Previous claim was rejected{tour.dispatchNotes ? `: ${tour.dispatchNotes}` : '. You can submit a new claim.'}
                              </div>
                            )}
                          </div>

                          {/* Tour Action Button - Claim & Admin Approval Flow */}
                          <div className="pt-2">
                            {isTourApproved ? (
                              <button
                                type="button"
                                onClick={() => setSelectedTourAccess(tour)}
                                className="w-full py-2.5 px-3 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 hover:border-emerald-400 rounded-2xl text-xs font-black text-center flex items-center justify-center gap-1.5 shadow-2xs transition-all cursor-pointer"
                              >
                                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                                <span>Approved • Full Access</span>
                              </button>
                            ) : isTourPendingApproval ? (
                              <div className="w-full py-2.5 px-3 bg-amber-50 text-amber-800 border border-amber-300 rounded-2xl text-xs font-black text-center flex items-center justify-center gap-1.5 shadow-2xs">
                                <Clock className="w-4 h-4 text-amber-600" />
                                <span>Pending Admin Approval</span>
                              </div>
                            ) : isTourQualified ? (
                              <button
                                type="button"
                                onClick={() => handleOpenClaimModal(tour.rewardId || tour.id, tour.destination, 'LIFETIME_TOUR', tour.duration)}
                                className="w-full py-2.5 px-3 bg-gradient-to-r from-[#0d9488] to-[#14b8a6] hover:from-[#04433d] hover:to-[#0d9488] text-white rounded-2xl text-xs font-black text-center flex items-center justify-center gap-1.5 shadow-md shadow-teal-900/15 transition-all cursor-pointer"
                              >
                                <Gift className="w-4 h-4" />
                                <span>{isTourRejected ? 'Re-submit Tour Claim' : 'Claim Now'}</span>
                              </button>
                            ) : isTourInProgress ? (
                              <div className="w-full py-2.5 bg-teal-50 text-[#0d9488] border border-teal-300 rounded-2xl text-xs font-extrabold text-center flex items-center justify-center gap-1.5 ring-1 ring-teal-400/20">
                                <Sparkles className="w-4 h-4 text-[#0d9488]" />
                                <span>Next Up • In Progress</span>
                              </div>
                            ) : (
                              <div className="w-full py-2.5 bg-slate-100/90 group-hover/card:bg-teal-50/70 text-slate-600 group-hover/card:text-[#0d9488] border border-slate-200 group-hover/card:border-teal-200 rounded-2xl text-xs font-bold text-center flex items-center justify-center gap-1.5 transition-colors">
                                <Lock className="w-3.5 h-3.5 opacity-70" />
                                <span>Unlock at {rankShortName}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: REWARD HISTORY */}
        {!loading && !error && activeTab === 'history' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <h3 className="text-xl font-black text-slate-900">
                  Rewards Earned
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  All claimed rewards earned by you till now, organized by Monthly Fast-Track Rewards and Lifetime Tours.
                </p>
              </div>

              {!isInactive && historyList.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  {[
                    { id: 'all' as const, label: `All Groups (${historyList.length})` },
                    { id: 'FAST_TRACK' as const, label: `Monthly Rewards (${monthlyEarnedHistory.length})` },
                    { id: 'LIFETIME_TOUR' as const, label: `Lifetime Tours (${tourEarnedHistory.length})` },
                  ].map((pill) => (
                    <button
                      key={pill.id}
                      onClick={() => setHistoryGroupFilter(pill.id)}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                        historyGroupFilter === pill.id
                          ? 'bg-[#04433d] text-white shadow-sm'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {pill.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {isInactive ? (
              <div className="p-12 text-center bg-white rounded-3xl border border-slate-200 space-y-3">
                <Lock className="w-12 h-12 text-amber-500 mx-auto" />
                <h4 className="text-base font-extrabold text-slate-800">Rewards Earned Locked • Activation Required</h4>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Complete your ₹1,500 Starter Kit purchase to participate in SS Healthcare Fast-Track and Lifetime Tours programs.
                </p>
                <button
                  onClick={() => router.push('/activation')}
                  className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs uppercase tracking-wider transition-all cursor-pointer shadow-sm"
                >
                  Activate Starter Kit
                </button>
              </div>
            ) : historyList.length === 0 ? (
              <div className="p-12 text-center bg-white rounded-3xl border border-slate-200 space-y-3">
                <Gift className="w-12 h-12 text-slate-300 mx-auto" />
                <h4 className="text-base font-extrabold text-slate-700">No Earned Rewards Yet</h4>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  As you hit your 8-month Fast-Track team milestones and lifetime ranks, your earned rewards will appear here grouped by category.
                </p>
              </div>
            ) : (
              <div className="space-y-8">
                {/* GROUP 1: MONTHLY FAST-TRACK REWARDS */}
                {(historyGroupFilter === 'all' || historyGroupFilter === 'FAST_TRACK') && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="p-2 rounded-xl bg-teal-50 border border-teal-200 text-[#0d9488]">
                          <Gift className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="text-base font-black text-slate-900">
                            Monthly Fast-Track Rewards
                          </h4>
                          <p className="text-xs text-slate-500">
                            Monthly team-milestone rewards earned till now
                          </p>
                        </div>
                      </div>
                      <span className="px-3 py-1 rounded-full bg-teal-50 border border-teal-200 text-[#04433d] text-xs font-extrabold">
                        {monthlyEarnedHistory.length} Earned
                      </span>
                    </div>

                    {monthlyEarnedHistory.length === 0 ? (
                      <div className="p-8 text-center bg-white rounded-2xl border border-dashed border-slate-300 text-xs text-slate-500">
                        No Monthly Fast-Track Rewards earned yet.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {monthlyEarnedHistory.map((item) => {
                          const isEligible = (item.status as string) === 'Eligible';
                          const matchingMilestone = fastTrackList.find((f) => `hist-${f.id}` === item.id);
                          return (
                            <div
                              key={item.id}
                              className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition-all space-y-4 flex flex-col justify-between"
                            >
                              <div className="space-y-3">
                                <div className="flex items-start justify-between gap-3">
                                  <div className="space-y-1">
                                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">
                                      {item.category} • {item.qualificationPeriod}
                                    </span>
                                    <h4 className="text-lg font-black text-slate-900 leading-snug">
                                      {item.rewardName}
                                    </h4>
                                    <span className="text-xs font-mono font-bold text-[#0d9488]">
                                      Ref: {item.referenceNo || item.id}
                                    </span>
                                  </div>

                                  <span
                                    className={`px-3 py-1 rounded-full text-xs font-extrabold shrink-0 ${
                                      item.status === 'Delivered'
                                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                        : item.status === 'Dispatched'
                                          ? 'bg-blue-100 text-blue-800 border border-blue-200'
                                          : item.status === 'Approved'
                                            ? 'bg-purple-100 text-purple-800 border border-purple-200'
                                            : isEligible
                                              ? 'bg-indigo-100 text-indigo-800 border border-indigo-200'
                                              : 'bg-amber-100 text-amber-800 border border-amber-200'
                                    }`}
                                  >
                                    {isEligible ? 'Earned • Ready to Claim' : item.status}
                                  </span>
                                </div>

                                <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-2xl border border-slate-100">
                                  {item.details.description}
                                </p>

                                {item.details.dispatchTracking && (
                                  <div className="flex items-center gap-2 text-xs text-slate-700 font-bold bg-teal-50/60 p-2.5 rounded-xl border border-teal-100">
                                    <Truck className="w-4 h-4 text-[#0d9488] shrink-0" />
                                    <span className="truncate">{item.details.dispatchTracking}</span>
                                  </div>
                                )}
                              </div>

                              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                                <span className="text-slate-400 font-bold">
                                  {isEligible ? 'Status:' : 'Claimed on:'}{' '}
                                  <strong className="text-slate-700">{item.claimedDate}</strong>
                                </span>
                                {isEligible && matchingMilestone ? (
                                  <button
                                    onClick={() => {
                                      setSelectedRewardToClaim({
                                        id: matchingMilestone.id,
                                        name: matchingMilestone.reward,
                                        type: 'FAST_TRACK',
                                        value: matchingMilestone.value,
                                      });
                                      setClaimNotes('');
                                      setClaimModalOpen(true);
                                    }}
                                    className="px-3.5 py-1.5 rounded-xl bg-[#0d9488] hover:bg-[#04433d] text-white font-extrabold transition-all cursor-pointer flex items-center gap-1"
                                  >
                                    <span>Claim Now</span>
                                    <ChevronRight className="w-3.5 h-3.5" />
                                  </button>
                                ) : (
                                  <button
                                    onClick={() => {
                                      setSelectedHistoryItem(item);
                                      setDetailModalOpen(true);
                                    }}
                                    className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-[#0d9488] hover:text-white text-slate-700 font-extrabold transition-all cursor-pointer flex items-center gap-1"
                                  >
                                    <span>View Details</span>
                                    <ChevronRight className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {/* GROUP 2: LIFETIME TOURS */}
                {(historyGroupFilter === 'all' || historyGroupFilter === 'LIFETIME_TOUR') && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="p-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-700">
                          <Compass className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="text-base font-black text-slate-900">
                            Lifetime Tours
                          </h4>
                          <p className="text-xs text-slate-500">
                            National & international tour packages earned till now
                          </p>
                        </div>
                      </div>
                      <span className="px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-extrabold">
                        {tourEarnedHistory.length} Earned
                      </span>
                    </div>

                    {tourEarnedHistory.length === 0 ? (
                      <div className="p-8 text-center bg-white rounded-2xl border border-dashed border-slate-300 text-xs text-slate-500">
                        No Lifetime Tours earned yet.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {tourEarnedHistory.map((item) => {
                          const isEligible = (item.status as string) === 'Eligible';
                          const matchingTour = toursList.find(
                            (t) =>
                              `hist-tour-${t.id}` === item.id ||
                              (t.rewardId && `hist-tour-${t.rewardId}` === item.id) ||
                              t.destination === item.destination
                          );
                          return (
                            <div
                              key={item.id}
                              className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition-all space-y-4 flex flex-col justify-between"
                            >
                              <div className="space-y-3">
                                <div className="flex items-start justify-between gap-3">
                                  <div className="space-y-1">
                                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">
                                      {item.category} • {item.qualificationPeriod}
                                    </span>
                                    <h4 className="text-lg font-black text-slate-900 leading-snug">
                                      {item.rewardName}
                                    </h4>
                                    <span className="text-xs font-mono font-bold text-amber-700">
                                      Ref: {item.referenceNo || item.id}
                                    </span>
                                  </div>

                                  <span
                                    className={`px-3 py-1 rounded-full text-xs font-extrabold shrink-0 ${
                                      item.status === 'Delivered'
                                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                        : item.status === 'Dispatched'
                                          ? 'bg-blue-100 text-blue-800 border border-blue-200'
                                          : item.status === 'Approved'
                                            ? 'bg-purple-100 text-purple-800 border border-purple-200'
                                            : isEligible
                                              ? 'bg-indigo-100 text-indigo-800 border border-indigo-200'
                                              : 'bg-amber-100 text-amber-800 border border-amber-200'
                                    }`}
                                  >
                                    {isEligible ? 'Earned • Ready to Claim' : item.status}
                                  </span>
                                </div>

                                <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-2xl border border-slate-100">
                                  {item.details.description}
                                </p>

                                {item.details.dispatchTracking && (
                                  <div className="flex items-center gap-2 text-xs text-slate-700 font-bold bg-amber-50/70 p-2.5 rounded-xl border border-amber-100">
                                    <Plane className="w-4 h-4 text-amber-600 shrink-0" />
                                    <span className="truncate">{item.details.dispatchTracking}</span>
                                  </div>
                                )}
                              </div>

                              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                                <span className="text-slate-400 font-bold">
                                  {isEligible ? 'Status:' : 'Claimed on:'}{' '}
                                  <strong className="text-slate-700">{item.claimedDate}</strong>
                                </span>
                                {isEligible && matchingTour ? (
                                  <button
                                    onClick={() => {
                                      setSelectedRewardToClaim({
                                        id: matchingTour.rewardId || matchingTour.id,
                                        name: matchingTour.destination,
                                        type: 'LIFETIME_TOUR',
                                        value: matchingTour.duration,
                                      });
                                      setClaimNotes('');
                                      setClaimModalOpen(true);
                                    }}
                                    className="px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-extrabold transition-all cursor-pointer flex items-center gap-1"
                                  >
                                    <span>Claim Tour</span>
                                    <ChevronRight className="w-3.5 h-3.5" />
                                  </button>
                                ) : (
                                  <button
                                    onClick={() => {
                                      setSelectedHistoryItem(item);
                                      setDetailModalOpen(true);
                                    }}
                                    className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-[#0d9488] hover:text-white text-slate-700 font-extrabold transition-all cursor-pointer flex items-center gap-1"
                                  >
                                    <span>View Details</span>
                                    <ChevronRight className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

      </div>

      {/* MODAL 1: CLAIM REWARD MODAL */}
      {claimModalOpen && selectedRewardToClaim && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-6 relative">
            <button
              onClick={() => setClaimModalOpen(false)}
              className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-teal-100 text-[#0d9488] flex items-center justify-center font-bold">
                <Gift className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-black text-slate-900">
                Claim {selectedRewardToClaim.type === 'LIFETIME_TOUR' ? 'Tour Package' : 'Milestone Reward'}
              </h3>
              <p className="text-xs text-slate-500">
                {selectedRewardToClaim.type === 'LIFETIME_TOUR' ? (
                  <>
                    You have unlocked <strong>{selectedRewardToClaim.name}</strong>. Submit your claim request to the admin for tour approval and voucher access.
                  </>
                ) : (
                  <>
                    You have met the qualification target for <strong>{selectedRewardToClaim.name}</strong>. Submit your request for dispatch verification.
                  </>
                )}
              </p>
            </div>

            <form onSubmit={handleConfirmClaim} className="space-y-4">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500 font-bold">Beneficiary Associate:</span>
                  <span className="font-extrabold text-slate-800">{user?.name} ({user?.id})</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-bold">Shipping Mobile:</span>
                  <span className="font-mono text-slate-800">{user?.phone}</span>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">
                  Delivery Notes / Travel Preferences (Optional):
                </label>
                <textarea
                  value={claimNotes}
                  onChange={(e) => setClaimNotes(e.target.value)}
                  placeholder="e.g. Please dispatch to primary address, or preferred month for tour travel..."
                  rows={3}
                  className="w-full p-3 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0d9488]"
                />
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setClaimModalOpen(false)}
                  className="flex-1 py-3 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50 transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={claiming}
                  className="flex-1 py-3 rounded-xl bg-gradient-to-r from-[#0d9488] to-[#14b8a6] hover:from-[#04433d] hover:to-[#0d9488] text-white text-xs font-extrabold transition-all shadow-md cursor-pointer disabled:opacity-50"
                >
                  {claiming ? 'Submitting...' : 'Confirm & Submit Claim'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: REWARD DETAIL VIEW MODAL */}
      {detailModalOpen && selectedHistoryItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-6 relative">
            <button
              onClick={() => setDetailModalOpen(false)}
              className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1">
              <span className="text-[10px] font-black uppercase text-teal-600 tracking-wider block">
                {selectedHistoryItem.category}
              </span>
              <h3 className="text-xl font-black text-slate-900">
                {selectedHistoryItem.rewardName}
              </h3>
              <p className="text-xs font-mono text-slate-500 font-bold">
                Reference: {selectedHistoryItem.referenceNo || selectedHistoryItem.id}
              </p>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-500 font-bold">Qualification Cycle:</span>
                  <span className="font-extrabold text-slate-800">{selectedHistoryItem.qualificationPeriod}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-bold">Date Claimed:</span>
                  <span className="font-extrabold text-slate-800">{selectedHistoryItem.claimedDate}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-bold">Fulfillment Status:</span>
                  <span className="font-extrabold text-[#0d9488]">{selectedHistoryItem.status}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-bold">Achieved Benchmark:</span>
                  <span className="font-extrabold text-slate-800">{selectedHistoryItem.details.achievedTarget}</span>
                </div>
              </div>

              {selectedHistoryItem.details.dispatchTracking && (
                <div className="p-4 rounded-2xl bg-teal-50 border border-teal-200 text-teal-900 space-y-1">
                  <span className="font-bold block text-[11px] text-teal-700">Dispatch & Delivery Tracking:</span>
                  <p className="font-mono text-xs font-bold">{selectedHistoryItem.details.dispatchTracking}</p>
                </div>
              )}

              <div className="space-y-1">
                <span className="text-slate-500 font-bold block text-[11px]">Description & Notes:</span>
                <p className="text-slate-700 leading-relaxed bg-slate-50 p-3 rounded-2xl border border-slate-100">
                  {selectedHistoryItem.details.description}
                  {selectedHistoryItem.details.notes && (
                    <span className="block mt-2 text-slate-500 italic">Note: {selectedHistoryItem.details.notes}</span>
                  )}
                </p>
              </div>
            </div>

            <button
              onClick={() => setDetailModalOpen(false)}
              className="w-full py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-all cursor-pointer"
            >
              Close Details
            </button>
          </div>
        </div>
      )}

      {/* MODAL 3: APPROVED TOUR FULL ACCESS MODAL */}
      {selectedTourAccess && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-emerald-200 space-y-6 relative">
            <button
              onClick={() => setSelectedTourAccess(null)}
              className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-black uppercase tracking-wider">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>Admin Approved • Full Access</span>
              </span>
              <h3 className="text-2xl font-black text-slate-900">
                {selectedTourAccess.destination}
              </h3>
              <p className="text-xs font-bold text-slate-500">
                {selectedTourAccess.type} • {selectedTourAccess.duration} • {selectedTourAccess.rank}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-600 font-bold">Beneficiary Associate:</span>
                <span className="font-extrabold text-slate-900">{user?.name} ({user?.id})</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600 font-bold">Validity:</span>
                <span className="font-extrabold text-emerald-700">{selectedTourAccess.qualificationWindow}</span>
              </div>
              {selectedTourAccess.voucherCode && (
                <div className="flex justify-between">
                  <span className="text-slate-600 font-bold">Tour Voucher Code:</span>
                  <span className="font-mono font-black text-emerald-800">{selectedTourAccess.voucherCode}</span>
                </div>
              )}
              {selectedTourAccess.approvalDate && (
                <div className="flex justify-between">
                  <span className="text-slate-600 font-bold">Approved On:</span>
                  <span className="font-extrabold text-slate-800">{selectedTourAccess.approvalDate}</span>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <span className="text-[11px] font-black text-slate-400 uppercase tracking-wider block">
                Included Tour Benefits
              </span>
              <ul className="space-y-2 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                {selectedTourAccess.highlights.map((h, i) => (
                  <li key={i} className="text-xs font-semibold text-slate-700 flex items-start gap-2.5">
                    <span className="w-4 h-4 rounded-full bg-emerald-100 border border-emerald-200 flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="w-2.5 h-2.5 text-emerald-700" />
                    </span>
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>

            {selectedTourAccess.dispatchNotes && (
              <div className="p-3.5 rounded-2xl bg-teal-50 border border-teal-200 text-xs text-teal-900 space-y-1">
                <span className="font-bold text-[11px] text-teal-700 block">Admin / Travel Desk Notes:</span>
                <p className="font-medium leading-relaxed">{selectedTourAccess.dispatchNotes}</p>
              </div>
            )}

            <button
              onClick={() => setSelectedTourAccess(null)}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-[#0d9488] to-[#14b8a6] hover:from-[#04433d] hover:to-[#0d9488] text-white text-xs font-extrabold transition-all shadow-md cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      )}

      {/* MODAL 4: APPROVED MONTHLY REWARD DETAILS MODAL */}
      {selectedRewardApproval && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-emerald-200 space-y-6 relative">
            <button
              onClick={() => setSelectedRewardApproval(null)}
              className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-black uppercase tracking-wider">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>Admin Approved • {selectedRewardApproval.claimStatus}</span>
              </span>
              <h3 className="text-2xl font-black text-slate-900">
                {selectedRewardApproval.reward}
              </h3>
              <p className="text-xs font-bold text-slate-500">
                {selectedRewardApproval.month} • {selectedRewardApproval.requiredRank || 'Milestone Reward'}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-600 font-bold">Beneficiary Associate:</span>
                <span className="font-extrabold text-slate-900">{user?.name} ({user?.id})</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600 font-bold">Milestone Target:</span>
                <span className="font-extrabold text-slate-800">{selectedRewardApproval.milestone}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600 font-bold">Fulfillment Status:</span>
                <span className="font-extrabold text-emerald-700">{selectedRewardApproval.claimStatus}</span>
              </div>
              {selectedRewardApproval.dispatchDetails?.courier && (
                <div className="flex justify-between">
                  <span className="text-slate-600 font-bold">Courier / Reference:</span>
                  <span className="font-extrabold text-slate-800">{selectedRewardApproval.dispatchDetails.courier}</span>
                </div>
              )}
              {selectedRewardApproval.dispatchDetails?.trackingNo && (
                <div className="flex justify-between">
                  <span className="text-slate-600 font-bold">Tracking AWB:</span>
                  <span className="font-mono font-black text-emerald-800">{selectedRewardApproval.dispatchDetails.trackingNo}</span>
                </div>
              )}
            </div>

            {selectedRewardApproval.dispatchDetails?.deliveryStatus && (
              <div className="p-3.5 rounded-2xl bg-teal-50 border border-teal-200 text-xs text-teal-900 space-y-1">
                <span className="font-bold text-[11px] text-teal-700 block">Admin / Dispatch Notes:</span>
                <p className="font-medium leading-relaxed">{selectedRewardApproval.dispatchDetails.deliveryStatus}</p>
              </div>
            )}

            <button
              onClick={() => setSelectedRewardApproval(null)}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-[#0d9488] to-[#14b8a6] hover:from-[#04433d] hover:to-[#0d9488] text-white text-xs font-extrabold transition-all shadow-md cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      )}

      {/* MODAL 5: AUTOMATIC ADMIN APPROVAL CELEBRATION POPUP */}
      {approvalPopupItems.length > 0 && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-emerald-200 space-y-5 relative">
            <button
              onClick={() => {
                if (typeof window !== 'undefined') {
                  const storageKey = `ssh_seen_approved_rewards_${user?.id || 'member'}`;
                  try {
                    const prev: string[] = JSON.parse(localStorage.getItem(storageKey) || '[]');
                    const next = Array.from(new Set([...(Array.isArray(prev) ? prev : []), ...approvalPopupItems.map((i) => i.key)]));
                    localStorage.setItem(storageKey, JSON.stringify(next));
                  } catch {
                    // ignore storage errors
                  }
                }
                setApprovalPopupItems([]);
              }}
              className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-black uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                <span>Approved by Admin</span>
              </span>
              <h3 className="text-2xl font-black text-slate-900">
                Congratulations, {user?.name || 'Associate'}!
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                The admin has approved {approvalPopupItems.length === 1 ? 'your reward claim' : `${approvalPopupItems.length} of your reward claims`}.
              </p>
            </div>

            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {approvalPopupItems.map((item) => (
                <div
                  key={item.key}
                  className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-1.5 text-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-black uppercase tracking-wider text-emerald-700 block">
                        {item.kind === 'LIFETIME_TOUR' ? 'Lifetime Tour' : 'Monthly Reward'} • {item.subtitle}
                      </span>
                      <h4 className="text-sm font-black text-slate-900">{item.title}</h4>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-black shrink-0">
                      {item.status}
                    </span>
                  </div>
                  {item.reference && (
                    <p className="font-mono font-bold text-emerald-800 text-[11px]">{item.reference}</p>
                  )}
                  {item.notes && (
                    <p className="text-slate-600 text-[11px] leading-snug">{item.notes}</p>
                  )}
                </div>
              ))}
            </div>

            <button
              onClick={() => {
                if (typeof window !== 'undefined') {
                  const storageKey = `ssh_seen_approved_rewards_${user?.id || 'member'}`;
                  try {
                    const prev: string[] = JSON.parse(localStorage.getItem(storageKey) || '[]');
                    const next = Array.from(new Set([...(Array.isArray(prev) ? prev : []), ...approvalPopupItems.map((i) => i.key)]));
                    localStorage.setItem(storageKey, JSON.stringify(next));
                  } catch {
                    // ignore storage errors
                  }
                }
                const first = approvalPopupItems[0];
                setApprovalPopupItems([]);
                if (first?.tour) {
                  setSelectedTourAccess(first.tour);
                } else if (first?.milestone) {
                  setSelectedRewardApproval(first.milestone);
                }
              }}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-[#0d9488] to-[#14b8a6] hover:from-[#04433d] hover:to-[#0d9488] text-white text-xs font-extrabold transition-all shadow-md cursor-pointer"
            >
              View Approval Details
            </button>
          </div>
        </div>
      )}
    </MemberLayout>
  );
}
