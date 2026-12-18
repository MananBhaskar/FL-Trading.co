'use client';

import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { 
  Users, 
  UserPlus, 
  Search, 
  Copy, 
  RefreshCw,
  AlertCircle,
  Lock,
  ArrowRight,
  Star,
  Layers,
  X,
  UserCheck,
  Award,
  Share2,
  TrendingUp
} from 'lucide-react';
import { MemberLayout } from '@/components/MemberLayout';
import { MemberMatrixTree } from '@/components/MemberMatrixTree';

const GenealogyTree = dynamic(
  () => import('@/components/GenealogyTree').then((mod) => mod.GenealogyTree),
  {
    loading: () => (
      <div className="w-full h-72 rounded-3xl bg-slate-100 border border-slate-200 animate-pulse flex items-center justify-center text-xs font-bold text-slate-400">
        Loading 5×5 Matrix Tree...
      </div>
    ),
  }
);
import { useApp } from '@/context/AppContext';
import { resolveMemberRank } from '@/lib/rankUtils';
import { fetchIndividualBv, resolveIndividualBv } from '@/lib/individualBv';
import { apiClient } from '@/services/apiClient';
import { teamService } from '@/services/team';
import { memberService } from '@/services/member';
import { earningsService } from '@/services/earnings';
import { walletService } from '@/services/wallet';
import { extractErrorMessage, normalizeThrownError } from '@/lib/errorUtils';
import { 
  GENEALOGY_LEVELS,
  getLevelConfig, 
  getProgressionStatus,
  getSyncedLevelCount,
  isActiveAssociate,
} from '@/data/genealogyLevels';

export default function MemberMyTeamPage() {
  const router = useRouter();
  const { user, setUser, accountStatus, authLoading, showToast, companyInfo } = useApp();
  const brandName = companyInfo.name || 'FL Trading.co';
  const isInactive = accountStatus !== 'ACTIVE';
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [teamData, setTeamData] = useState<any>(null);
  const [rankData, setRankData] = useState<any>(null);
  const [networkTreeData, setNetworkTreeData] = useState<any>(null);
  const [teamTreeData, setTeamTreeData] = useState<any>(null);
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [earningsData, setEarningsData] = useState<any>(null);
  const [earningsTransactions, setEarningsTransactions] = useState<any[]>([]);
  const [walletData, setWalletData] = useState<any>(null);
  const [apiLifetimeBv, setApiLifetimeBv] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  // Default to the current active level via effectiveTabLevel until the user selects another tab
  const [selectedTabLevel, setSelectedTabLevel] = useState<number | null>(null);

  const fetchTeam = async () => {
    setLoading(true);
    setError(null);
    try {
      const mockMode = apiClient.isMockMode();
      const [
        res,
        lifetimeBv,
        rankRes,
        networkTreeRes,
        teamTreeRes,
        dashRes,
        earningsRes,
        earningsTxnsRes,
        walletRes,
      ] = await Promise.all([
        teamService.getTeamData({
          generation: 'All',
        }),
        fetchIndividualBv(),
        mockMode
          ? Promise.resolve(null)
          : apiClient.get<any>('/api/ranks/me').catch(() => null),
        mockMode
          ? Promise.resolve(null)
          : apiClient.get<any>('/api/network/tree?depth=8').catch(() => null),
        mockMode
          ? teamService.getTeamTree().catch(() => null)
          : Promise.resolve(null),
        memberService.getDashboardData().catch(() => null),
        earningsService.getEarningsSummary().catch(() => null),
        earningsService.getTransactions({ limit: 200 }).catch(() => null),
        walletService.getWalletData().catch(() => null),
      ]);
      if (res.success && res.data) {
        setTeamData(res.data);
      } else {
        setError(extractErrorMessage(res, 'Failed to load downline team data'));
      }
      if (lifetimeBv !== null) {
        setApiLifetimeBv(lifetimeBv);
      }
      if (rankRes?.success && rankRes.data) {
        setRankData(rankRes.data);
      }
      if (networkTreeRes?.success && networkTreeRes.data) {
        setNetworkTreeData(networkTreeRes.data);
      }
      if (teamTreeRes?.success && teamTreeRes.data) {
        setTeamTreeData(teamTreeRes.data);
      }
      if (dashRes?.success && dashRes.data) {
        setDashboardData(dashRes.data);
      }
      if (earningsRes?.success && earningsRes.data) {
        setEarningsData(earningsRes.data);
      }
      if (earningsTxnsRes?.success && Array.isArray(earningsTxnsRes.data?.transactions)) {
        setEarningsTransactions(earningsTxnsRes.data.transactions);
      }
      if (walletRes?.success && walletRes.data) {
        setWalletData(walletRes.data);
      }
    } catch (err: any) {
      setError(normalizeThrownError(err, 'Unable to connect to downline service'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading) {
      fetchTeam();
    }
  }, [authLoading, accountStatus]);

  const handleCopyLink = () => {
    if (!user?.id) {
      showToast('Associate ID not loaded yet.', 'warning');
      return;
    }
    const link = `https://fltrading.in/register?ref=${user.id}`;
    navigator.clipboard.writeText(link);
    showToast(`Referral link copied: ${link}`, 'success');
  };

  const allMembers = teamData?.allMembers || [];
  const directs = teamData?.directs || [];
  const generationBreakdown = teamData?.summary?.generationBreakdown;
  const level1Breakdown = generationBreakdown?.find((g: any) => Number(g?.generation) === 1);

  const activeDirectsFromList = directs.filter((d: any) => isActiveAssociate(d)).length;
  const activeDirectsCount = isInactive
    ? 0
    : typeof level1Breakdown?.activeCount === 'number'
    ? level1Breakdown.activeCount
    : directs.length > 0
    ? activeDirectsFromList
    : typeof rankData?.directActiveCount === 'number'
    ? rankData.directActiveCount
    : 0;

  const activeTeamCount = isInactive
    ? 0
    : typeof teamData?.summary?.activeMembers === 'number'
    ? teamData.summary.activeMembers
    : allMembers.length > 0
    ? allMembers.filter((m: any) => isActiveAssociate(m)).length
    : typeof rankData?.activeTeam === 'number'
    ? rankData.activeTeam
    : 0;

  const isDirectQualified = activeDirectsCount >= 5;

  const { isRanked, matchedRank, displayTitle: effectiveRankTitle } = resolveMemberRank({
    isInactive,
    rankName: rankData?.currentRank || user?.rank,
    officialLevel: rankData?.currentLevel,
    nextRankLevel: rankData?.nextRank?.level,
    directCount: activeDirectsCount,
  });

  // Progression: Only previously cleared levels + current level + next level (Not all levels at once!)
  const progression = getProgressionStatus(
    (lvlNum) =>
      getSyncedLevelCount({
        lvlNum,
        generationBreakdown,
        allMembers,
        activeDirectsCount,
        nextLevelNumber: rankData?.nextRank?.level,
        nextLevelActiveCount: rankData?.activeTeam,
        resolvedRankLevel: matchedRank?.level ?? 0,
        isInactive,
        includeRankCompletion: true,
      }),
    isInactive
  );

  const handleShareWhatsApp = () => {
    if (!user?.id) {
      showToast('Associate ID not loaded yet.', 'warning');
      return;
    }
    const link = `https://fltrading.in/register?ref=${user.id}`;
    const text = encodeURIComponent(`Join my ${brandName} team using this link: ${link}`);
    window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank');
    showToast('Opening WhatsApp to share invitation...', 'info');
  };

  // Sync resolved leadership rank into app context when confirmed by team/rank APIs

  useEffect(() => {
    if (isInactive || !teamData || !isRanked || !matchedRank) return;
    if (user?.rank !== effectiveRankTitle || user?.level !== matchedRank.level) {
      setUser((prev: any) => ({
        ...prev,
        rank: effectiveRankTitle,
        level: matchedRank.level,
      }));
    }
  }, [isInactive, teamData, isRanked, matchedRank, effectiveRankTitle, user?.rank, user?.level, setUser]);

  const matchedLevelConfig = GENEALOGY_LEVELS.find(
    (lvl) => lvl.name.toLowerCase() === (matchedRank?.rank || effectiveRankTitle.replace(/\s+leader$/i, '')).trim().toLowerCase()
  ) || GENEALOGY_LEVELS[0];

  const individualBV = resolveIndividualBv({
    isInactive,
    apiLifetimeBv,
    user,
  });

  const teamBV = isInactive
    ? 0
    : typeof teamData?.summary?.totalTeamBV === 'number'
    ? teamData.summary.totalTeamBV
    : typeof dashboardData?.kpis?.teamBV === 'number'
    ? dashboardData.kpis.teamBV
    : allMembers.reduce((sum: number, m: any) => sum + (Number(m?.personalBV ?? m?.teamBV) || 0), 0);

  // Only show cleared levels, current active level, or levels where members have already joined
  const visibleTabLevels = progression.visibleLevels.filter((lvl) => {
    const isCleared = progression.clearedLevelNumbers.includes(lvl.level);
    const isCurrent = lvl.level === progression.currentLevelNumber;
    const hasMembers = allMembers.some((m: any) => Number(m.generation || m.level) === lvl.level);
    return isCleared || isCurrent || hasMembers;
  });

  const effectiveTabLevel = selectedTabLevel ?? progression.currentLevelNumber;

  // When a user tab is active, filter members for that level
  const filteredMembers = allMembers.filter((m: any) => {
    const memberLvl = Number(m.generation || m.level);
    const matchesLevel = memberLvl === effectiveTabLevel;
    const q = searchQuery.toLowerCase().trim();
    const matchesQuery =
      !q ||
      (m.name && m.name.toLowerCase().includes(q)) ||
      (m.id && m.id.toLowerCase().includes(q)) ||
      (m.phone && m.phone.includes(q));
    return matchesLevel && matchesQuery;
  });

  const activeLevelConfig = getLevelConfig(effectiveTabLevel);

  return (
    <MemberLayout
      title="My Team & Network"
      allowInactive={true}
    >
      {/* Loading state */}
      {loading && (
        <div className="p-8 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center justify-center gap-3 text-slate-600">
          <RefreshCw className="w-5 h-5 text-[#0c4a6e] animate-spin" />
          <span className="text-sm font-semibold">Synchronizing Downline Matrix Hierarchy...</span>
        </div>
      )}

      {/* Error state */}
      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600" />
            <span>{error}</span>
          </div>
          <button
            onClick={fetchTeam}
            className="px-3 py-1 bg-white border border-rose-300 rounded-lg text-rose-900 cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* Team KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

        {/* 1. Direct Joins */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-xs hover:shadow-md hover:border-slate-300 transition-all duration-200 flex flex-col justify-between group">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Direct Joins</span>
              <div className="p-2 rounded-xl bg-amber-50 text-amber-600 border border-amber-200/80 group-hover:bg-amber-500 group-hover:text-white transition-colors">
                <UserCheck className="w-4 h-4" />
              </div>
            </div>
            <div className="my-2">
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-black text-slate-900 tracking-tight">
                  {activeDirectsCount}
                </span>
                {!isInactive && (
                  <span
                    className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${
                      isDirectQualified
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-amber-50 text-amber-700 border-amber-200'
                    }`}
                  >
                    {isDirectQualified ? 'Qualified' : 'Active'}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 mt-0.5 font-medium">
                {isInactive
                  ? 'Activate account first'
                  : isDirectQualified
                  ? 'Star goal completed'
                  : 'People you invited'}
              </p>
            </div>
          </div>
          <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-slate-500 font-medium">Status:</span>
            {isInactive ? (
              <span className="text-amber-600 font-semibold">Locked</span>
            ) : isDirectQualified ? (
              <strong className="text-emerald-600 font-bold">Qualified</strong>
            ) : (
              <strong className="text-amber-600 font-bold">In Progress</strong>
            )}
          </div>
        </div>

        {/* 2. Total Team */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-xs hover:shadow-md hover:border-slate-300 transition-all duration-200 flex flex-col justify-between group">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Total Team</span>
              <div className="p-2 rounded-xl bg-sky-50 text-sky-700 border border-sky-200/80 group-hover:bg-[#0c4a6e] group-hover:text-white transition-colors">
                <Users className="w-4 h-4" />
              </div>
            </div>
            <div className="my-2">
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-black text-slate-900 tracking-tight">
                  {activeTeamCount}
                </span>
                <span className="text-xs text-slate-400 font-medium">People</span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5 font-medium">
                Active people under you
              </p>
            </div>
          </div>
          <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-slate-500 font-medium">Levels:</span>
            <strong className="text-sky-700 font-bold">Up to 8 Levels</strong>
          </div>
        </div>

        {/* 3. Team BV Points */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-xs hover:shadow-md hover:border-purple-300/80 transition-all duration-200 flex flex-col justify-between group">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                Team BV Points
              </span>
              <div className="p-2 rounded-xl bg-purple-50 text-purple-600 border border-purple-100/80 group-hover:bg-purple-600 group-hover:text-white transition-colors">
                <TrendingUp className="w-4 h-4" />
              </div>
            </div>
            <div className="my-2">
              <div className="text-2xl font-black text-purple-700 tracking-tight">
                {teamBV.toLocaleString('en-IN')} <span className="text-sm font-bold">BV</span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5 font-medium">
                Repurchase BV across your team
              </p>
            </div>
          </div>
          <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-slate-500 font-medium">Your Personal BV:</span>
            <strong className="text-purple-700 font-bold">
              {individualBV.toLocaleString('en-IN')} BV
            </strong>
          </div>
        </div>

        {/* 4. Your Star */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-xs hover:shadow-md hover:border-slate-300 transition-all duration-200 flex flex-col justify-between group">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Your Star</span>
              <div
                className={`p-2 rounded-xl border transition-colors ${
                  isRanked
                    ? 'bg-amber-50 text-amber-600 border-amber-200/80'
                    : 'bg-slate-100 text-slate-600 border-slate-200'
                }`}
              >
                <Award className="w-4 h-4" />
              </div>
            </div>
            <div className="my-2">
              <div className="flex items-center gap-2">
                {isRanked && (
                  <svg
                    viewBox="0 0 24 24"
                    className="w-5 h-5 shrink-0 animate-star-breathe"
                    style={{
                      fill: matchedLevelConfig.starColor.hex,
                      color: matchedLevelConfig.starColor.hex,
                      filter: `drop-shadow(0 0 6px ${matchedLevelConfig.starColor.hex}99)`,
                    }}
                  >
                    <path
                      d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
                      stroke={matchedLevelConfig.starColor.hex}
                      strokeWidth="1.5"
                    />
                  </svg>
                )}
                <span
                  className={`text-2xl font-black tracking-tight ${
                    isInactive
                      ? 'text-amber-700'
                      : isRanked
                      ? 'text-slate-900'
                      : 'text-slate-700'
                  }`}
                  style={isRanked ? { color: matchedLevelConfig.starColor.hex } : undefined}
                >
                  {isInactive ? 'Not Active' : effectiveRankTitle}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5 font-medium">
                {isInactive
                  ? 'Activate kit to start'
                  : isRanked
                  ? 'Current star level'
                  : 'Working toward Star Leader'}
              </p>
            </div>
          </div>
          <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-slate-500 font-medium">Status:</span>
            {isInactive ? (
              <span className="text-amber-600 font-semibold">Activate Kit</span>
            ) : isRanked ? (
              <strong className="text-emerald-600 font-bold">{effectiveRankTitle}</strong>
            ) : (
              <strong className="text-amber-600 font-bold">No Star Yet</strong>
            )}
          </div>
        </div>

      </div>

      {/* Inactive State: Activation Required */}
      {isInactive ? (
        <div className="p-8 sm:p-12 text-center rounded-2xl bg-amber-50/50 border border-amber-200 space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center mx-auto shadow-sm">
            <Lock className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-black text-slate-900">
              Activation Required • 5×5 Matrix Downline Directory Locked
            </h3>
            <p className="text-xs text-slate-600 max-w-lg mx-auto leading-relaxed">
              Your account is registered but unactivated. Purchase the official ₹1,500 Starter Kit to activate your ID, unlock your personal referral link, and start placing frontline associates into your 8-level downline matrix team.
            </p>
          </div>
          <button
            onClick={() => router.push('/activation')}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-black uppercase tracking-wider transition-all cursor-pointer shadow-md"
          >
            <span>Activate Starter Kit (₹1,500)</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Visual 5×5 Network Tree Structure (Top Node + 5 Child Nodes at a time, all 8 levels expandable) */}
          <MemberMatrixTree
            rootUser={{
              id: user?.id,
              name: user?.name,
              rank: effectiveRankTitle,
            }}
            directs={directs}
            allMembers={allMembers}
            networkTreeData={networkTreeData}
            teamTreeData={teamTreeData}
            dashboardData={dashboardData}
            earningsData={earningsData}
            earningsTransactions={earningsTransactions}
            walletData={walletData}
            activeDirectsCount={activeDirectsCount}
            activeTeamCount={activeTeamCount}
            isMockMode={apiClient.isMockMode()}
          />

          {/* PRIMARY VIEW: Milestone Star Progression (Only Cleared, Current & Next Level) */}
          <GenealogyTree
            generationBreakdown={generationBreakdown}
            allMembers={allMembers}
            activeDirectsCount={activeDirectsCount}
            nextLevelNumber={rankData?.nextRank?.level}
            nextLevelActiveCount={rankData?.activeTeam}
            nextLevelProgressPercent={rankData?.nextRank?.progressPercent}
            resolvedRankLevel={matchedRank?.level ?? 0}
            onSelectLevel={(lvlNum) => setSelectedTabLevel(lvlNum)}
            selectedLevel={effectiveTabLevel}
          />

          {/* Level Tabs to View Users: Current, Cleared, and Populated Levels */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div>
                <h4 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                  <Layers className="w-4 h-4 text-[#0c4a6e]" />
                  Team Members by Level
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  Click a level below to see everyone who joined in that level.
                </p>
              </div>
            </div>

            {/* Level Tabs */}
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 sm:gap-2.5">
              {visibleTabLevels.map((lvl) => {
                const isSelected = effectiveTabLevel === lvl.level;
                const isCleared = progression.clearedLevelNumbers.includes(lvl.level);
                const isCurrent = lvl.level === progression.currentLevelNumber;

                const statusLabel = isCleared ? 'Done' : isCurrent ? 'Current' : 'Joined';
                const statusBadgeClass = isCleared
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : isCurrent
                  ? 'bg-amber-50 text-amber-800 border border-amber-300'
                  : 'bg-slate-100 text-slate-600 border border-slate-200';

                return (
                  <button
                    key={lvl.level}
                    onClick={() => setSelectedTabLevel(lvl.level)}
                    className={`px-2.5 sm:px-4 py-2 rounded-xl text-[11px] sm:text-xs font-bold transition-all whitespace-nowrap cursor-pointer flex items-center justify-between sm:justify-start gap-1.5 sm:gap-2 border shadow-sm min-w-0 ${
                      isSelected
                        ? 'bg-[#0c4a6e] text-white border-[#0c4a6e] shadow-md ring-2 ring-[#0c4a6e]/40'
                        : isCurrent
                        ? 'bg-amber-50/80 text-slate-900 border-amber-300 hover:bg-amber-100/70 shadow-xs'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-[#0c4a6e] hover:bg-slate-50'
                    }`}
                  >
                    <span className="flex items-center gap-1.5 min-w-0 truncate">
                      {isCurrent && !isSelected && (
                        <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping shrink-0" />
                      )}
                      <Star
                        className={`w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 transition-transform ${isSelected ? 'scale-110' : ''}`}
                        style={{
                          color: isSelected ? '#FFFFFF' : lvl.starColor.hex,
                          fill: isSelected ? '#FFFFFF' : lvl.starColor.hex,
                          filter: isSelected
                            ? 'drop-shadow(0 0 4px rgba(255,255,255,0.85))'
                            : `drop-shadow(0 0 5px ${lvl.starColor.hex}90)`,
                        }}
                      />
                      <span className="font-extrabold truncate">{lvl.name}</span>
                    </span>
                    <span
                      className={`text-[9px] sm:text-[10px] font-bold px-1.5 sm:px-2 py-0.5 rounded-full shrink-0 ${
                        isSelected ? 'bg-white/20 text-white' : statusBadgeClass
                      }`}
                    >
                      {statusLabel}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* MEMBER DIRECTORY LIST (Always visible for selected level, fixed height + scrollable) */}
            {activeLevelConfig && (
              <div className="pt-1 space-y-3 animate-fadeIn">
                {/* Directory Header Bar */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-200/80">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#0c4a6e] to-[#0c4a6e] text-white flex items-center justify-center font-black text-xs shadow-sm shrink-0">
                      L{activeLevelConfig.level}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h5 className="font-extrabold text-sm text-slate-900 leading-tight">
                          {activeLevelConfig.name} Members
                        </h5>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-200/80 text-slate-700">
                          {filteredMembers.length} {filteredMembers.length === 1 ? 'person' : 'people'}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        People joined in Level {activeLevelConfig.level}
                      </p>
                    </div>
                  </div>

                  <div className="relative sm:w-72">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search by name, ID or phone..."
                      className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-xs text-slate-800 bg-white focus:outline-none focus:border-[#0c4a6e] shadow-sm"
                    />
                  </div>
                </div>

                {/* Fixed-Height Scrollable Directory Table */}
                <div className="h-[300px] overflow-y-auto overflow-x-auto rounded-xl border border-slate-200 shadow-sm bg-white">
                  {/* Mobile Card List (No Horizontal Scroll) */}
                  <div className="sm:hidden divide-y divide-slate-100">
                    {filteredMembers.length === 0 ? (
                      <div className="py-12 px-4 text-center text-slate-400 font-medium space-y-1">
                        <p className="text-sm font-bold text-slate-600">
                          No associates found in {activeLevelConfig.name}
                        </p>
                        <p className="text-xs text-slate-400">
                          Associates attaching to Level {activeLevelConfig.level} will appear here.
                        </p>
                      </div>
                    ) : (
                      filteredMembers.map((member: any) => (
                        <div key={member.id} className="p-3.5 space-y-2">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="font-bold text-slate-900 text-xs truncate">{member.name}</p>
                              <p className="text-[11px] font-mono font-semibold text-[#0c4a6e]">
                                {member.id} {member.phone ? `• ${member.phone}` : ''}
                              </p>
                            </div>
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                                member.status === 'Active'
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  : 'bg-slate-100 text-slate-600 border border-slate-200'
                              }`}
                            >
                              <span className={`w-1.5 h-1.5 rounded-full ${member.status === 'Active' ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                              {member.status}
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 pt-1 border-t border-slate-100">
                            <span className="font-medium text-slate-700">{member.rank}</span>
                            <span>Directs: <strong className="text-slate-800">{member.directCount}</strong></span>
                            <span>{member.joinedDate}</span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  {/* Desktop / Tablet Table */}
                  <table className="hidden sm:table w-full text-left text-xs">
                    <thead className="sticky top-0 z-10 bg-slate-50 shadow-2xs">
                      <tr className="border-b border-slate-200 text-slate-600 font-bold tracking-wider">
                        <th className="py-3.5 px-4">Associate ID</th>
                        <th className="py-3.5 px-4">Member Name</th>
                        <th className="py-3.5 px-4">Rank</th>
                        <th className="py-3.5 px-4">Joined Date</th>
                        <th className="py-3.5 px-4 text-center">Directs</th>
                        <th className="py-3.5 px-4 text-center">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {filteredMembers.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="py-12 text-center text-slate-400 font-medium">
                            <div className="space-y-1">
                              <p className="text-sm font-bold text-slate-600">
                                No associates found in {activeLevelConfig.name}
                              </p>
                              <p className="text-xs text-slate-400">
                                Associates attaching to Level {activeLevelConfig.level} will appear here.
                              </p>
                            </div>
                          </td>
                        </tr>
                      ) : (
                        filteredMembers.map((member: any) => {
                          const lvlConfig = getLevelConfig(member.generation || member.level);
                          return (
                            <tr key={member.id} className="hover:bg-slate-50/80 transition-colors">
                              <td className="py-3.5 px-4 font-mono font-bold text-slate-900">{member.id}</td>
                              <td className="py-3.5 px-4 font-bold text-slate-900">
                                {member.name}
                                <span className="block text-[11px] text-slate-400 font-normal">{member.phone}</span>
                              </td>
                              <td className="py-3.5 px-4 font-semibold text-slate-700">{member.rank}</td>
                              <td className="py-3.5 px-4 text-slate-500">{member.joinedDate}</td>
                              <td className="py-3.5 px-4 text-center font-bold text-slate-800">{member.directCount}</td>
                              <td className="py-3.5 px-4 text-center">
                                <span
                                  className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                                    member.status === 'Active'
                                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                      : 'bg-slate-100 text-slate-600 border border-slate-200'
                                  }`}
                                >
                                  <span className={`w-1.5 h-1.5 rounded-full ${member.status === 'Active' ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                                  {member.status}
                                </span>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </MemberLayout>
  );
}
