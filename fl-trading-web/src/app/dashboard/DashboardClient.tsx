'use client';

import React, { useState, useEffect, useId } from 'react';
import {
  Layers,
  Wallet,
  Users,
  ShoppingBag,
  Trophy,
  FileText,
  Copy,
  Share2,
  CheckCircle2,
  ArrowUpRight,
  Clock,
  Sparkles,
  RefreshCw,
  AlertCircle,
  Target,
  Award,
  X,
  Check,
  ExternalLink,
  MessageCircle,
  ChevronRight,
  Lock,
  ArrowRight,
  Star,
  Gift
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { MemberLayout } from '@/components/MemberLayout';
import { api } from '@/lib/api';
import { apiClient } from '@/services/apiClient';
import { memberService } from '@/services/member';
import { walletService } from '@/services/wallet';
import { earningsService } from '@/services/earnings';
import { RANKS_DATA, COMPANY_INFO } from '@/data/planData';
import { calculateSundayMidnightCountdown } from '@/data/weeklyVaultData';
import { resolveMemberRank } from '@/lib/rankUtils';
import { getLevelConfig } from '@/data/genealogyLevels';
import { resolveWeeklyPayoutSummary } from '@/lib/weeklyPayout';
import { fetchIndividualBv, resolveIndividualBv } from '@/lib/individualBv';
import { GenerationWalletCard, WeeklyPayoutCard } from '@/components/WeeklyPayoutCard';
import { IndividualBvCard } from '@/components/IndividualBvCard';
import { extractErrorMessage, normalizeThrownError } from '@/lib/errorUtils';

/**
 * Official Rank Star Configuration with Exact User-Specified Colors:
 * Level 1: Bright Amber   (#FFB020)
 * Level 2: Metallic Silver (#A8B8CC)
 * Level 3: Royal Gold      (#FFD000)
 * Level 4: Ruby Crimson    (#F12B62)
 * Level 5: Platinum Blue   (#20B8D5)
 * Level 6: Electric Blue   (#3985FF)
 * Level 7: Royal Amethyst  (#A855F7)
 * Level 8: Imperial Gold   (#E6A817)
 */
const RANK_STAR_COLORS: Record<number, {
  hex: string;
  from: string;
  to: string;
  name: string;
  colorName: string;
  glowRgba: string;
}> = {
  1: { hex: '#FFB020', from: '#FFE29A', to: '#D98A00', name: 'Star', colorName: 'Bright Amber', glowRgba: 'rgba(255, 176, 32, 0.85)' },
  2: { hex: '#A8B8CC', from: '#FFFFFF', to: '#6F8299', name: 'Silver', colorName: 'Metallic Silver', glowRgba: 'rgba(168, 184, 204, 0.85)' },
  3: { hex: '#FFD000', from: '#FFF3A8', to: '#C79E00', name: 'Gold', colorName: 'Royal Gold', glowRgba: 'rgba(255, 208, 0, 0.9)' },
  4: { hex: '#F12B62', from: '#FFA6BD', to: '#B50B39', name: 'Ruby', colorName: 'Ruby Crimson', glowRgba: 'rgba(241, 43, 98, 0.85)' },
  5: { hex: '#20B8D5', from: '#A3F2FF', to: '#0E7D93', name: 'Platinum', colorName: 'Platinum Blue', glowRgba: 'rgba(32, 184, 213, 0.85)' },
  6: { hex: '#3985FF', from: '#B8D5FF', to: '#0A52CC', name: 'Diamond', colorName: 'Electric Blue', glowRgba: 'rgba(57, 133, 255, 0.85)' },
  7: { hex: '#A855F7', from: '#E9D5FF', to: '#741BD1', name: 'Crown', colorName: 'Royal Amethyst', glowRgba: 'rgba(168, 85, 247, 0.85)' },
  8: { hex: '#F5B800', from: '#FFF4B8', to: '#A86E00', name: 'King', colorName: 'Imperial Gold', glowRgba: 'rgba(245, 184, 0, 0.92)' },
};

/**
 * RankStarBadge Component
 * Displays a standalone BIG leadership star without any box container or border.
 * Features:
 * - Direct glowing 5-point star rendered in the official rank color
 * - Rhythmic breathing scale & atmospheric aura drop-shadow (animate-star-breathe)
 * - Twinkling diamond sparkle on the star tip (animate-star-twinkle)
 */
interface RankStarBadgeProps {
  level?: number;
  rankName?: string;
  size?: 'sm' | 'md' | 'lg';
  isUnranked?: boolean;
  className?: string;
}

function RankStarBadge({
  level,
  rankName,
  size = 'md',
  isUnranked = false,
  className = '',
}: RankStarBadgeProps) {
  const uniqueId = useId();
  const resolvedLevel = level || (rankName ? (RANKS_DATA.find(r => r.rank.toLowerCase() === rankName.toLowerCase())?.level || 1) : 1);
  const theme = RANK_STAR_COLORS[resolvedLevel] || RANK_STAR_COLORS[1];
  const color = theme.hex;
  const gradId = `star-grad-${resolvedLevel}-${uniqueId.replace(/:/g, '')}`;

  // Big star dimensions without any box constraint
  const starDimensions = {
    sm: 'w-9 h-9',
    md: 'w-20 h-20 sm:w-24 sm:h-24',
    lg: 'w-24 h-24 sm:w-28 sm:h-28',
  }[size];

  if (isUnranked) {
    return (
      <div className={`relative inline-flex items-center justify-center shrink-0 ${className}`}>
        <svg
          viewBox="0 0 24 24"
          className={`${starDimensions} text-slate-300 drop-shadow-sm transition-transform duration-300`}
          fill="none"
          stroke="#94A3B8"
          strokeWidth="1.25"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
        </svg>
      </div>
    );
  }

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 select-none ${className}`}
      title={`${theme.name} Leader (Level ${resolvedLevel} - ${theme.colorName})`}
    >
      {/* Big Animated 5-Point Jewel Star */}
      <svg
        viewBox="0 0 24 24"
        className={`${starDimensions} animate-star-breathe transition-all duration-300 relative z-10`}
        style={{
          ['--star-glow' as any]: theme.glowRgba,
          filter: `drop-shadow(0 0 16px ${theme.glowRgba}) drop-shadow(0 3px 8px rgba(0,0,0,0.18))`,
        }}
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%" spreadMethod="reflect">
            <stop offset="0%" stopColor={theme.from} />
            <stop offset="35%" stopColor={color} />
            <stop offset="65%" stopColor={theme.to} />
            <stop offset="100%" stopColor={theme.from} />
            <animate
              attributeName="x1"
              values="-100%;100%"
              dur="4s"
              repeatCount="indefinite"
            />
            <animate
              attributeName="x2"
              values="0%;200%"
              dur="4s"
              repeatCount="indefinite"
            />
          </linearGradient>
        </defs>
        <path
          d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
          fill={`url(#${gradId})`}
          stroke={theme.to}
          strokeWidth="0.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      {/* Twinkling Diamond Sparkle on the Upper Star Tip */}
      {size !== 'sm' && (
        <div className="absolute top-0 right-1 z-20 pointer-events-none animate-star-twinkle">
          <svg viewBox="0 0 16 16" className="w-5 h-5 text-white drop-shadow-[0_0_6px_rgba(255,255,255,1)]">
            <path
              d="M8 0L9.5 6.5L16 8L9.5 9.5L8 16L6.5 9.5L0 8L6.5 6.5L8 0Z"
              fill="white"
            />
          </svg>
        </div>
      )}
    </div>
  );
}

const formatLeaderLabel = (rank?: string): string => {
  const clean = String(rank || '').trim();
  if (!clean) return 'Star Leader';
  return clean.toLowerCase().endsWith(' leader') ? clean : `${clean} Leader`;
};

export default function DashboardPage() {
  const { user, setUser, accountStatus, authLoading, setCurrentPage, showToast, triggerConfetti, companyInfo } = useApp();
  const brandName = companyInfo.name || 'FL Trading.co';

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [rankData, setRankData] = useState<any>(null);
  const [walletData, setWalletData] = useState<any>(null);
  const [earningsTxns, setEarningsTxns] = useState<any[]>([]);
  const [apiLifetimeBv, setApiLifetimeBv] = useState<number | null>(null);

  // Copy States
  const [copiedId, setCopiedId] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const fetchDashboard = async () => {
    setLoading(true);
    setError(null);
    try {
      const [res, rankRes, walletRes, lifetimeBv, earningsRes] = await Promise.all([
        memberService.getDashboardData(user?.rank),
        apiClient.isMockMode()
          ? Promise.resolve(null)
          : apiClient.get<any>('/api/ranks/me').catch(() => null),
        walletService.getWalletData().catch(() => null),
        fetchIndividualBv(),
        earningsService.getTransactions({ limit: 100 }).catch(() => null),
      ]);
      if (res.success && res.data) {
        setDashboardData(res.data);
      } else {
        setError(extractErrorMessage(res, 'Failed to load dashboard data'));
      }
      if (rankRes?.success && rankRes.data) {
        setRankData(rankRes.data);
      }
      if (walletRes?.success && walletRes.data) {
        setWalletData(walletRes.data);
      }
      if (earningsRes?.success && earningsRes.data?.transactions) {
        setEarningsTxns(earningsRes.data.transactions);
      }
      if (lifetimeBv !== null) {
        setApiLifetimeBv(lifetimeBv);
      }
    } catch (err: any) {
      setError(normalizeThrownError(err, 'An unexpected error occurred while fetching dashboard data'));
    } finally {
      setLoading(false);
    }
  };

  const lastFetchedKeyRef = React.useRef<string | null>(null);

  useEffect(() => {
    if (authLoading) return;
    const fetchKey = `${user?.id ?? ''}:${user?.rank ?? ''}:${accountStatus ?? ''}`;
    if (lastFetchedKeyRef.current === fetchKey) return;
    lastFetchedKeyRef.current = fetchKey;
    fetchDashboard();
  }, [authLoading, user?.id, user?.rank, accountStatus]);

  // Sunday midnight closing countdown (shared with Wallet page)
  const [closingCountdown, setClosingCountdown] = useState({ days: 0, hours: 0, mins: 0 });

  useEffect(() => {
    const updateCountdown = () => {
      const { days, hours, mins } = calculateSundayMidnightCountdown();
      setClosingCountdown({ days, hours, mins });
    };

    updateCountdown();
    const timer = setInterval(updateCountdown, 30000);
    return () => clearInterval(timer);
  }, []);

  // Member & KPI data derived directly from the authenticated API response
  const member = dashboardData?.member || user || {};
  const isInactive = accountStatus !== 'ACTIVE';

  // Determine whether to display "Welcome, [Name]!" (first-time / unactivated member) or "Welcome back, [Name]!" (returning active leader)
  const [isFirstTime, setIsFirstTime] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    return Boolean(
      isInactive ||
      member?.isFirstLogin ||
      (member?.id && localStorage.getItem(`ssh_has_visited_${member.id}`) !== 'true')
    );
  });

  useEffect(() => {
    if (typeof window !== 'undefined' && member?.id) {
      const visitKey = `ssh_has_visited_${member.id}`;
      const hasVisited = localStorage.getItem(visitKey) === 'true';
      if (!hasVisited || isInactive || member?.isFirstLogin) {
        setIsFirstTime(true);
        if (!isInactive) {
          localStorage.setItem(visitKey, 'true');
        }
      } else {
        setIsFirstTime(false);
      }
    }
  }, [member?.id, isInactive, member?.isFirstLogin]);

  const rawKpis = dashboardData?.kpis || {
    generationWallet: 0,
    repurchaseBVWallet: 0,
    activeTeam: 0,
    availableWithdrawal: 0,
    directsCount: 0,
    totalEarned: 0,
    totalWithdrawn: 0,
    teamBV: 0,
  };

  // For unactivated associates, balance & matrix figures remain at 0 until kit purchase
  const kpis = isInactive ? {
    generationWallet: 0,
    repurchaseBVWallet: 0,
    activeTeam: 0,
    availableWithdrawal: 0,
    directsCount: 0,
    totalEarned: 0,
    totalWithdrawn: 0,
    teamBV: 0,
  } : rawKpis;

  const weeklyPayoutSummary = resolveWeeklyPayoutSummary({
    isInactive,
    dashboardData,
    walletData,
  });

  const individualBV = resolveIndividualBv({
    isInactive,
    apiLifetimeBv,
    dashboardData,
    walletData,
    user,
  });

  const memberId = member?.id || user?.id || '';
  const referral = dashboardData?.referral || {
    link: memberId ? `https://flthub.net/register?ref=${memberId}` : '',
    code: memberId || '—',
    whatsappShareText: memberId ? `Join ${brandName} Skyfee™ Sanitary Pads Business with me! Sponsoring ID: ${memberId}. Register for ₹0 Free Registration and unlock 8-Level Generation earnings: https://flthub.net/register?ref=${memberId}` : '',
  };

  const apiRankProgress = dashboardData?.rankProgress;
  const directCurrentCount =
    typeof rankData?.directActiveCount === 'number'
      ? rankData.directActiveCount
      : (apiRankProgress?.directCurrent ?? kpis.directsCount ?? member?.directCount ?? 0);
  const isBelowStarRequirement =
    !isInactive &&
    directCurrentCount < 5 &&
    (rankData ? Number(rankData.currentLevel || 0) === 0 : true);
  const effectiveNextRankLevel = isBelowStarRequirement
    ? 1
    : (rankData?.nextRank?.level ?? apiRankProgress?.nextRank?.level);
  const effectiveOfficialLevel = isBelowStarRequirement
    ? 0
    : (typeof rankData?.currentLevel === 'number' ? rankData.currentLevel : undefined);

  const { isRanked, isMaxRank, matchedRank, nextRankInfo, displayTitle: resolvedRankTitle } = resolveMemberRank({
    isInactive,
    rankName:
      isBelowStarRequirement ||
      (rankData ? Number(rankData.currentLevel || 0) === 0 : apiRankProgress?.nextRank?.level === 1)
        ? undefined
        : rankData?.currentRank || apiRankProgress?.currentRank?.rank || member?.rank || user?.rank,
    officialLevel: effectiveOfficialLevel,
    nextRankLevel: effectiveNextRankLevel,
    directCount: isInactive ? 0 : directCurrentCount,
  });

  useEffect(() => {
    if (isInactive || !dashboardData || !isRanked || !matchedRank) return;
    if (user?.rank !== resolvedRankTitle || user?.level !== matchedRank.level) {
      setUser((prev: any) => ({
        ...prev,
        rank: resolvedRankTitle,
        level: matchedRank.level,
      }));
    }
  }, [isInactive, dashboardData, isRanked, matchedRank, resolvedRankTitle, user?.rank, user?.level, setUser]);

  const currentRankInfo = matchedRank;
  const teamTarget = isBelowStarRequirement
    ? 5
    : typeof rankData?.nextRank?.teamTarget === 'number' && rankData.nextRank.teamTarget > 0
      ? rankData.nextRank.teamTarget
      : typeof apiRankProgress?.teamTarget === 'number' && apiRankProgress.teamTarget > 0
        ? apiRankProgress.teamTarget
        : isRanked
          ? (nextRankInfo?.teamSize || matchedRank?.teamSize || 25)
          : 5;
  const teamCurrent = isInactive
    ? 0
    : isBelowStarRequirement
      ? directCurrentCount
      : typeof rankData?.activeTeam === 'number'
        ? rankData.activeTeam
        : typeof apiRankProgress?.teamCurrent === 'number'
          ? apiRankProgress.teamCurrent
          : isRanked
            ? 0
            : directCurrentCount;
  const progressPercent = isInactive
    ? 0
    : isBelowStarRequirement
      ? Math.min(100, Math.round((directCurrentCount / 5) * 100))
      : isMaxRank
        ? 100
        : typeof rankData?.nextRank?.progressPercent === 'number'
          ? Math.min(100, Math.max(0, rankData.nextRank.progressPercent))
          : typeof apiRankProgress?.progressPercent === 'number'
            ? Math.min(100, Math.max(0, apiRankProgress.progressPercent))
            : Math.min(100, Math.round((teamCurrent / teamTarget) * 100));
  const remainingTeam = isInactive
    ? teamTarget
    : isBelowStarRequirement
      ? Math.max(0, 5 - directCurrentCount)
      : isMaxRank
        ? 0
        : rankData
          ? Math.max(0, teamTarget - teamCurrent)
          : typeof apiRankProgress?.remainingTeam === 'number'
            ? apiRankProgress.remainingTeam
            : Math.max(0, teamTarget - teamCurrent);

  const rankProgress = {
    currentRank: currentRankInfo,
    nextRank: nextRankInfo,
    progressPercent,
    remainingDirects:
      typeof apiRankProgress?.remainingDirects === 'number'
        ? apiRankProgress.remainingDirects
        : Math.max(0, 5 - directCurrentCount),
    remainingTeam,
    directCurrent: directCurrentCount,
    directTarget: apiRankProgress?.directTarget ?? 5,
    teamCurrent,
    teamTarget,
    qualification: apiRankProgress?.qualification || (isMaxRank ? 'Top Rank Achieved' : isRanked ? (nextRankInfo?.qualification || '5 Star Leaders') : '5 Direct Joinings'),
    perks: isMaxRank ? (matchedRank?.perks || 'Lifetime Achievement') : (nextRankInfo?.perks || apiRankProgress?.perks || '1 Bonus Sanitary Pad Pack'),
  };

  const dashboardRecentEntries: any[] = dashboardData?.recentGenerationEntries || [];
  const recentById = new Map(dashboardRecentEntries.map((e: any) => [String(e.id), e]));
  const fullGenerationEntries = earningsTxns
    .filter((t: any) => String(t.type || '').toLowerCase().includes('generation'))
    .map((t: any) => {
      const matched = recentById.get(String(t.id));
      const parsedLevel =
        matched?.level ??
        (t.level !== undefined
          ? Number(t.level)
          : Number((String(t.description || '').match(/L(\d+)/i) || [])[1]) || 1);
      return {
        id: t.id,
        date: t.date || matched?.date || '—',
        memberId: matched?.memberId || t.memberId || t.sourceMemberId || 'Team Member',
        level: parsedLevel,
        commission: Number(t.amount ?? matched?.commission ?? 0),
      };
    });
  const recentGenerationEntries =
    fullGenerationEntries.length > 0 ? fullGenerationEntries : dashboardRecentEntries;
  const resolveShortcutRoute = (route?: string, id?: string) => {
    if (route === 'shop') return 'products';
    if (id === 'my-invoices' || id === 'my-orders') return 'orders';
    return route || 'dashboard';
  };

  const defaultQuickAccess = isInactive
    ? [
      { id: 'genealogy', title: '5×5 Matrix Team', subtitle: '5×5 Downline Matrix & Team Hierarchy', route: 'my-team', iconName: 'Users', badge: '0 Members (Locked)' },
      { id: 'repurchase-store', title: 'Products & Repurchase', subtitle: 'Skyfee™ Pads & Starter Kit Activation', route: 'products', iconName: 'ShoppingBag', badge: 'Member Store' },
      { id: 'my-orders', title: 'My Orders & Invoices', subtitle: 'Order Tracking, GST Receipts & Reorders', route: 'orders', iconName: 'FileText', badge: 'GST Invoices' },
      { id: 'fast-track-tours', title: 'Rewards & Tours', subtitle: 'Monthly Rewards & Lifetime Tour Bonanza', route: 'ranks-rewards', iconName: 'Trophy', badge: 'Locked • Activation Required' },
      { id: 'payout-wallet', title: 'Payout Wallet', subtitle: 'Weekly Vault, Breakdown & Auto-Settlements', route: 'wallet', iconName: 'Wallet', badge: '₹0 Available (Locked)' },
    ]
    : [
      { id: 'genealogy', title: '5×5 Matrix Team', subtitle: '5×5 Downline Matrix & Team Hierarchy', route: 'my-team', iconName: 'Users', badge: `${kpis.activeTeam} Members` },
      { id: 'repurchase-store', title: 'Products & Repurchase', subtitle: 'Order Skyfee™ Anion Sanitary Packs', route: 'products', iconName: 'ShoppingBag', badge: `${individualBV} BV` },
      { id: 'my-orders', title: 'My Orders & Invoices', subtitle: 'Order Tracking, GST Receipts & Reorders', route: 'orders', iconName: 'FileText', badge: 'GST Invoices' },
      { id: 'fast-track-tours', title: 'Rewards & Tours', subtitle: 'Fast-Track Months 1–8 & 5 Lifetime Tours', route: 'ranks-rewards', iconName: 'Trophy', badge: (currentRankInfo && currentRankInfo.level >= 4) ? 'Tour Unlocked' : resolvedRankTitle },
      { id: 'payout-wallet', title: 'Payout Wallet', subtitle: 'Generation Ledger, Vault & Withdrawals', route: 'wallet', iconName: 'Wallet', badge: `₹${Math.round(weeklyPayoutSummary.availableInWallet || kpis.availableWithdrawal || 0).toLocaleString('en-IN')} Available` },
    ];

  const apiQuickAccess = Array.isArray(dashboardData?.quickAccess) && dashboardData.quickAccess.length >= 5
    ? dashboardData.quickAccess.map((item: any) => ({
      ...item,
      route: resolveShortcutRoute(item.route, item.id),
    }))
    : null;

  const quickAccess = isInactive ? defaultQuickAccess : (apiQuickAccess || defaultQuickAccess);

  // Actions
  const handleCopyMemberId = () => {
    const id = member?.id || '';
    if (!id) {
      showToast('Member ID is not loaded yet.', 'warning');
      return;
    }
    navigator.clipboard.writeText(id);
    setCopiedId(true);
    showToast(`Member ID (${id}) copied to clipboard!`, 'success');
    setTimeout(() => setCopiedId(false), 2000);
  };

  const handleCopyLink = () => {
    if (!referral.link) {
      showToast('Sponsor ID is not available yet.', 'warning');
      return;
    }
    navigator.clipboard.writeText(referral.link);
    setCopiedLink(true);
    showToast(`Referral link copied to clipboard!`, 'success');
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleShareWhatsApp = () => {
    if (!referral.whatsappShareText) {
      showToast('Sponsor ID is not available yet.', 'warning');
      return;
    }
    const text = encodeURIComponent(referral.whatsappShareText);
    const url = `https://api.whatsapp.com/send?text=${text}`;
    window.open(url, '_blank');
    showToast(`Opening WhatsApp to share invitation...`, 'info');
  };

  return (
    <MemberLayout>
      {/* Synchronization Alert */}
      {loading && (
        <div className="p-3.5 rounded-2xl bg-sky-50 border border-sky-200 text-sky-800 text-xs font-bold flex items-center justify-center gap-2 shadow-2xs animate-pulse">
          <RefreshCw className="w-4 h-4 text-[#0c4a6e] animate-spin" />
          <span>Synchronizing live member matrix and earnings performance...</span>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-center justify-between shadow-2xs">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            onClick={fetchDashboard}
            className="px-3 py-1 bg-white border border-rose-300 rounded-lg text-rose-900 hover:bg-rose-100 transition-colors cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 2. MEMBER WELCOME SECTION                                                 */}
      {/* ========================================================================= */}
      <section className="relative rounded-2xl bg-gradient-to-r from-[#0c4a6e] via-[#0c4a6e] to-[#082f49] text-white p-4 sm:p-5 lg:p-6 border border-[#0c4a6e]/40 shadow-lg overflow-hidden">
        {/* Decorative backdrop accents */}
        <div className="absolute top-0 right-0 w-72 h-72 bg-[#38bdf8]/10 rounded-full blur-3xl pointer-events-none -mr-16 -mt-16" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none -ml-16 -mb-16" />

        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">

          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                {isFirstTime ? 'Welcome' : 'Welcome back'}, {member?.name || 'Associate'}!
              </h1>
              {/* Current Rank Badge */}
              {isInactive ? (
                <span className="text-[11px] font-extrabold px-3 py-1 rounded-full bg-amber-500/80 text-white shadow-sm border border-amber-300/30 whitespace-nowrap">
                  Unactivated Associate
                </span>
              ) : isRanked && matchedRank ? (
                <span className={`text-[11px] font-extrabold px-3 py-1 rounded-full bg-gradient-to-r ${matchedRank.badgeColor} animate-gradient-flow text-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.35)] shadow-sm border border-amber-200/40 whitespace-nowrap`}>
                  {matchedRank.rank} Leader (Level {matchedRank.level})
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-400/40 text-amber-300 text-[11px] font-bold shadow-sm whitespace-nowrap">
                  <Award className="w-3 h-3 text-amber-400 shrink-0" />
                  <span>Unranked</span>
                </span>
              )}
            </div>

            {/* Core Identifier & Status Badges */}
            <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs text-sky-100/90 font-medium">
              {/* Member ID with 1-click copy */}
              <div className="flex items-center gap-1.5 bg-[#0c4a6e]/90 px-3 py-1.5 rounded-xl border border-[#0c4a6e]/40 shadow-xs">
                <span className="text-sky-400 font-mono text-[11px] font-semibold">Member ID:</span>
                <strong className="text-white font-mono tracking-wider">{member?.id || '—'}</strong>
                <button
                  onClick={handleCopyMemberId}
                  title="Copy Member ID"
                  className="p-1 hover:text-white text-sky-300 hover:bg-white/10 rounded-md transition-colors cursor-pointer ml-0.5"
                >
                  {copiedId ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>

              {/* Activation Status */}
              <span className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold text-[11px] border shadow-xs ${!isInactive
                ? 'bg-emerald-950/70 text-emerald-300 border-emerald-500/40'
                : 'bg-amber-950/70 text-amber-300 border-amber-500/40'
                }`}>
                <span className={`w-2 h-2 rounded-full ${!isInactive ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
                {!isInactive ? 'Active' : 'Pending Kit Activation'}
              </span>

              {/* Sunday Closing Countdown */}
              <div
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0c4a6e]/90 border border-amber-500/40 text-amber-300 text-[11px] font-bold shadow-xs"
                title="Weekly closing happens every Sunday at midnight"
              >
                <Clock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span className="text-sky-200/80 font-medium">Sun Closing:</span>
                <span className="font-mono tracking-wide">
                  {closingCountdown.days}d {closingCountdown.hours}h {closingCountdown.mins}m
                </span>
              </div>
            </div>

            {/* Sponsor & Joining Info */}
            {isInactive ? (
              <p className="text-xs text-amber-300/90 pt-0.5 font-medium">
                Status: <strong>Account Pending Activation</strong> • Purchase the ₹1,500 Starter Kit to activate business rights and sponsor frontline associates.
              </p>
            ) : (
              <p className="text-xs text-sky-200/80 pt-0.5">
                Sponsor ID: <strong className="text-white font-mono">{member?.sponsorId || '—'}</strong> • Joined: {member?.joinedDate || '—'}
              </p>
            )}
          </div>

          {/* Referral Card (Clear & balanced on top-right) */}
          <div className="w-full lg:w-[320px] shrink-0 rounded-2xl bg-[#0c4a6e]/80 border border-[#0c4a6e]/40 p-4 space-y-2.5 shadow-md">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-wider text-sky-300 flex items-center gap-1.5">
                  <Share2 className="w-3.5 h-3.5 text-[#38bdf8]" />
                  <span>Share Referral Link</span>
                </span>
                <p className="text-[11px] text-sky-100/75 mt-0.5">
                  Invite new members using your link
                </p>
              </div>
              <span className="text-[11px] text-white bg-[#0c4a6e] border border-[#0c4a6e]/40 px-2 py-0.5 rounded-lg font-mono font-bold shrink-0">
                {memberId || referral.code || '—'}
              </span>
            </div>

            <div className="flex items-center gap-2 pt-0.5">
              <button
                onClick={handleCopyLink}
                className={`flex-1 flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold shadow-sm transition-all cursor-pointer whitespace-nowrap ${copiedLink
                  ? 'bg-emerald-600 text-white shadow-emerald-950/40'
                  : 'bg-gradient-to-r from-[#0c4a6e] to-[#0c4a6e] hover:from-[#0c4a6e] hover:to-[#0c4a6e] text-white shadow-sky-950/40'
                  }`}
                title="Copy Your Personal Referral Link"
              >
                {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-100" /> : <Copy className="w-3.5 h-3.5 text-sky-100" />}
                <span>{copiedLink ? 'Copied!' : 'Copy Link'}</span>
              </button>
              <button
                onClick={handleShareWhatsApp}
                className="flex-1 flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#25D366] hover:bg-[#20ba59] text-white text-xs font-bold shadow-sm shadow-emerald-950/40 transition-all cursor-pointer whitespace-nowrap"
                title="Share Referral Link on WhatsApp"
              >
                <Share2 className="w-3.5 h-3.5 text-white" />
                <span>WhatsApp</span>
              </button>
            </div>
          </div>

        </div>
      </section>

      {/* ========================================================================= */}
      {/* 3. FOUR KPI CARDS                                                         */}
      {/* ========================================================================= */}
      <section className="-mt-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

          {/* KPI 1: Total Earnings */}
          <GenerationWalletCard
            generationWallet={weeklyPayoutSummary.generationWallet}
            availableInWallet={weeklyPayoutSummary.availableInWallet}
            isInactive={isInactive}
          />

          {/* KPI 2: Your BV Points */}
          <IndividualBvCard bvVolume={individualBV} isInactive={isInactive} />

          {/* KPI 3: Your Team */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-xs hover:shadow-md hover:border-blue-300/80 transition-all duration-200 flex flex-col justify-between group">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Your Team</span>
                <div className="p-2 rounded-xl bg-blue-50 text-blue-600 border border-blue-100/80 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                  <Users className="w-4 h-4" />
                </div>
              </div>
              <div className="my-2">
                <div className="text-2xl font-black text-slate-900 tracking-tight">
                  {kpis.activeTeam.toLocaleString('en-IN')} <span className="text-xs font-semibold text-slate-400">People</span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5 font-medium">
                  Total members under you
                </p>
              </div>
            </div>
            <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="text-slate-500 font-medium">Direct Joins:</span>
              <strong className="text-blue-700 font-bold">
                {isInactive ? 'Locked' : `${kpis.directsCount || 0} People`}
              </strong>
            </div>
          </div>

          {/* KPI 4: Last Week Payout */}
          <WeeklyPayoutCard
            summary={weeklyPayoutSummary}
            isInactive={isInactive}
            actionLabel="Open Wallet"
            onAction={() => setCurrentPage('wallet')}
          />

        </div>
      </section>

      {/* ========================================================================= */}
      {/* 4. RANK PROGRESS SECTION (MINIMAL STARS & PROGRESS FOR ALL USERS)         */}
      {/* ========================================================================= */}
      <section className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-50 text-amber-600 border border-amber-200 shrink-0">
              <Award className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-black text-slate-900 tracking-tight">Your Star & Progress</h2>
              <p className="text-xs text-slate-500">
                Your current star and progress to the next star
              </p>
            </div>
          </div>

          <button
            onClick={() => setCurrentPage('ranks-rewards')}
            className="text-xs font-bold text-[#0c4a6e] hover:text-white flex items-center gap-1 px-3 py-1.5 rounded-xl bg-sky-50/70 border border-sky-200/70 hover:bg-sky-50 transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>View Rewards</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          {/* Current Star */}
          <div className="lg:col-span-3 p-4 rounded-xl bg-slate-50/80 border border-slate-200/90 text-center flex flex-col items-center justify-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Your Star</span>
            <div className="animate-float py-1">
              <RankStarBadge
                level={!isInactive && isRanked && matchedRank ? matchedRank.level : undefined}
                rankName={!isInactive ? matchedRank?.rank : undefined}
                isUnranked={isInactive || !isRanked}
                size="md"
              />
            </div>
            <h3 className="text-sm font-black text-slate-900">
              {!isInactive && isRanked && matchedRank ? formatLeaderLabel(matchedRank.rank) : 'No Star Yet'}
            </h3>
          </div>

          {/* Progress Bar */}
          <div className="lg:col-span-6 p-4 rounded-xl bg-white border border-slate-200/90 flex flex-col justify-center space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-800">
                {isMaxRank && !isInactive ? (
                  <>
                    Highest Star Achieved: <span className="text-[#0c4a6e]">{formatLeaderLabel(matchedRank?.rank || 'King')}</span>
                  </>
                ) : (
                  <>
                    Progress to <span className="text-[#0c4a6e]">{formatLeaderLabel(nextRankInfo?.rank)}</span>
                  </>
                )}
              </span>
              <span className="font-mono font-black text-xs px-2.5 py-0.5 rounded-full bg-sky-50 text-[#0c4a6e] border border-sky-200">
                {isInactive ? 0 : rankProgress.progressPercent}% Done
              </span>
            </div>

            <div className="relative w-full h-3.5 bg-slate-100 rounded-full overflow-hidden p-0.5 border border-slate-200/90">
              <div
                className="h-full bg-gradient-to-r from-sky-500 via-emerald-500 to-amber-500 rounded-full transition-all duration-700 ease-out"
                style={{ width: `${Math.max(4, isInactive ? 0 : rankProgress.progressPercent)}%` }}
              />
            </div>

            <div className="flex items-center justify-between text-[11px] font-medium text-slate-500">
              <span>{!isInactive && isRanked && matchedRank ? formatLeaderLabel(matchedRank.rank) : 'Start'}</span>
              <span>{isMaxRank && !isInactive ? 'Max Rank Achieved' : `Next: ${formatLeaderLabel(nextRankInfo?.rank)}`}</span>
            </div>
          </div>

          {/* Next Star */}
          {isMaxRank && !isInactive ? (
            <div className="lg:col-span-3 p-4 rounded-xl bg-amber-50/60 border border-amber-200/90 text-center flex flex-col items-center justify-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700">Top Status</span>
              <div className="relative inline-flex items-center justify-center py-1">
                <div className="w-12 h-12 rounded-2xl bg-amber-100 border border-amber-300/80 flex items-center justify-center shadow-xs">
                  <Trophy className="w-6 h-6 text-amber-600" />
                </div>
              </div>
              <h3 className="text-sm font-black text-slate-900">
                Max Rank Achieved
              </h3>
            </div>
          ) : (() => {
            const targetLevel = nextRankInfo?.level || 1;
            const targetConfig = getLevelConfig(targetLevel);
            return (
              <div className="lg:col-span-3 p-4 rounded-xl bg-slate-50/80 border border-slate-200/90 text-center flex flex-col items-center justify-center gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Next Star</span>
                <div className="relative inline-flex items-center justify-center py-1">
                  <div
                    className="absolute -inset-2 rounded-full blur-md pointer-events-none"
                    style={{ backgroundColor: `${targetConfig.starColor.hex}30` }}
                  />
                  <div className="animate-float">
                    <RankStarBadge
                      level={targetLevel}
                      rankName={nextRankInfo?.rank}
                      size="md"
                    />
                  </div>
                </div>
                <h3 className="text-sm font-black text-slate-900">
                  {formatLeaderLabel(nextRankInfo?.rank)}
                </h3>
              </div>
            );
          })()}
        </div>

        {isInactive && (
          <div className="px-3.5 py-2.5 rounded-xl bg-amber-50/90 border border-amber-300 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5">
            <div className="flex items-center gap-2 text-xs text-amber-950 font-medium">
              <Lock className="w-3.5 h-3.5 text-amber-700 shrink-0" />
              <span>
                <strong>Activation Kit Required:</strong> Activate your account to unlock star levels and rewards.
              </span>
            </div>
            <button
              onClick={() => setCurrentPage('activation')}
              className="px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black text-[11px] uppercase tracking-wider shadow-xs transition-all cursor-pointer whitespace-nowrap flex items-center gap-1 shrink-0"
            >
              <span>Activate Kit</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </section>

      {/* ========================================================================= */}
      {/* 6. RECENT GENERATION ENTRIES                                              */}
      {/* ========================================================================= */}
      <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <Layers className="w-5 h-5 text-emerald-600" />
              <h2 className="text-lg font-black text-slate-900">Recent Generation Entries</h2>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Live commission log from team activations across the 8-Level 5×5 matrix
            </p>
          </div>

          <button
            type="button"
            onClick={() => setCurrentPage('my-earnings')}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-sky-50 hover:bg-[#0c4a6e] text-[#0c4a6e] hover:text-white border border-sky-200 hover:border-[#0c4a6e] text-xs font-bold shadow-2xs transition-all cursor-pointer shrink-0 self-start sm:self-auto"
          >
            <span>View All Entries</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>

        {isInactive ? (
          /* Locked State for Unactivated Associates */
          <div className="p-8 text-center rounded-2xl bg-amber-50/50 border border-amber-200 space-y-3">
            <div className="w-12 h-12 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center mx-auto">
              <Lock className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-black text-slate-900">Activation Required • Generation Commission Log Locked</h3>
            <p className="text-xs text-slate-600 max-w-md mx-auto">
              Generation commissions from L1 (₹300) to L8 (₹51.20) are recorded once your official ₹1,500 Starter Kit is activated.
            </p>
            <button
              onClick={() => setCurrentPage('activation')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-black uppercase tracking-wider transition-all cursor-pointer shadow-sm"
            >
              <span>Activate Starter Kit (₹1,500)</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : recentGenerationEntries.length === 0 ? (
          /* Empty State for Newly Activated Members */
          <div className="p-8 text-center rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
            <div className="w-12 h-12 rounded-full bg-sky-50 border border-sky-200 text-[#0c4a6e] flex items-center justify-center mx-auto">
              <Layers className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-black text-slate-900">No Generation Entries Recorded Yet</h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              As your frontline and downline team members activate their Skyfee™ ₹1,500 starter kits, their generation commissions (₹300 on L1, ₹100 on L2, ₹48 on L3–L7, ₹51.20 on L8) will appear here in real-time.
            </p>
            <button
              onClick={handleCopyLink}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0c4a6e] hover:bg-[#0c4a6e] text-white text-xs font-bold transition-colors cursor-pointer"
            >
              <Copy className="w-4 h-4" />
              <span>Copy Your Referral Link</span>
            </button>
          </div>
        ) : (
          <div className="max-h-[320px] overflow-y-auto overflow-x-auto rounded-xl border border-slate-200/80">
            <table className="w-full min-w-[480px] table-fixed text-left text-xs">
              <thead className="sticky top-0 z-10 bg-slate-50 shadow-2xs">
                <tr className="border-b border-slate-200 text-slate-600 font-bold">
                  <th className="w-[26%] py-3 px-4">Date</th>
                  <th className="w-[28%] py-3 px-4">Member ID</th>
                  <th className="w-[22%] py-3 px-4">Level</th>
                  <th className="w-[24%] py-3 px-4 text-right">Commission</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentGenerationEntries.map((entry: any) => (
                  <tr key={entry.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="w-[26%] py-3.5 px-4 text-slate-600 font-medium">{entry.date}</td>
                    <td className="w-[28%] py-3.5 px-4 font-mono font-bold text-slate-900">{entry.memberId}</td>
                    <td className="w-[22%] py-3.5 px-4">
                      <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 font-bold text-[10px]">
                        Level {entry.level}
                      </span>
                    </td>
                    <td className="w-[24%] py-3.5 px-4 text-right font-black text-emerald-600">
                      +₹{entry.commission.toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

    </MemberLayout>
  );
}