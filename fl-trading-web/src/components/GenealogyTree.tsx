import React from 'react';
import { Sparkles, CheckCircle2, Target, Zap, ArrowDown, Award } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  calculateStarProgress,
  getActiveGenerationCount,
  getProgressionStatus,
  getSyncedLevelCount,
  GenealogyLevelConfig
} from '@/data/genealogyLevels';

interface GenealogyTreeProps {
  generationBreakdown?: any[];
  allMembers?: any[];
  activeDirectsCount?: number;
  activeTeamCount?: number;
  nextLevelNumber?: number;
  nextLevelActiveCount?: number;
  nextLevelProgressPercent?: number;
  resolvedRankLevel?: number;
  onSelectLevel?: (level: number | null) => void;
  selectedLevel?: number | null;
}

export const GenealogyTree = ({
  generationBreakdown,
  allMembers = [],
  activeDirectsCount,
  nextLevelNumber: nextRankTargetLevel,
  nextLevelActiveCount,
  nextLevelProgressPercent,
  resolvedRankLevel,
  onSelectLevel,
  selectedLevel,
}: GenealogyTreeProps) => {
  const { accountStatus } = useApp();
  const isInactive = accountStatus !== 'ACTIVE';

  const getCountForLevel = (lvlNum: number): number =>
    getSyncedLevelCount({
      lvlNum,
      generationBreakdown,
      allMembers,
      activeDirectsCount,
      nextLevelNumber: nextRankTargetLevel,
      nextLevelActiveCount,
      isInactive,
    });

  const totalDownlineCount = [1, 2, 3, 4, 5, 6, 7, 8].reduce(
    (sum, lvl) => sum + getActiveGenerationCount(lvl, generationBreakdown, allMembers, isInactive),
    0
  );

  const {
    clearedLevelNumbers,
    currentLevelNumber,
    nextLevelNumber,
    visibleLevels,
  } = getProgressionStatus(
    (lvlNum) =>
      getSyncedLevelCount({
        lvlNum,
        generationBreakdown,
        allMembers,
        activeDirectsCount,
        nextLevelNumber: nextRankTargetLevel,
        nextLevelActiveCount,
        resolvedRankLevel,
        isInactive,
        includeRankCompletion: true,
      }),
    isInactive
  );

  // Separate current active level as the MAIN HERO from cleared milestones and next target
  const currentLevelConfig = visibleLevels.find((lvl) => lvl.level === currentLevelNumber);
  const clearedLevelConfigs = visibleLevels.filter((lvl) => clearedLevelNumbers.includes(lvl.level));
  const nextLevelConfig = visibleLevels.find(
    (lvl) => lvl.level === nextLevelNumber && lvl.level !== currentLevelNumber && !clearedLevelNumbers.includes(lvl.level)
  );

  /**
   * High-Precision SVG Star Renderer with LinearGradient Liquid Fill
   * Completely eliminates square clipping boxes, distortion, or misalignment
   */
  const renderStar = (
    starIdx: number,
    filledStars: number,
    nextStarIndex: number,
    nextStarPercent: number,
    levelConfig: GenealogyLevelConfig,
    isHero: boolean = false
  ) => {
    const isFull = starIdx <= filledStars;
    const isPartial = starIdx === nextStarIndex && nextStarPercent > 0 && !isFull;
    const percent = isFull ? 100 : isPartial ? Math.round(nextStarPercent) : 0;
    const color = levelConfig.starColor.hex || '#fbbf24';
    const gradId = `star-fill-l${levelConfig.level}-s${starIdx}-${isHero ? 'hero' : 'sm'}`;
    const sizeClass = isHero ? 'w-11 h-11 sm:w-14 sm:h-14' : 'w-6 h-6 sm:w-7 sm:h-7';

    return (
      <div key={starIdx} className="relative flex flex-col items-center justify-center">
        <svg
          viewBox="0 0 24 24"
          className={`${sizeClass} transition-all duration-300 ${isFull ? 'scale-105 animate-star-breathe' : isPartial ? 'animate-pulse' : ''
            }`}
          style={{
            ['--star-glow' as any]: color,
            filter: isFull
              ? `drop-shadow(0 0 10px ${color}b3)`
              : isPartial
                ? `drop-shadow(0 0 6px ${color}80)`
                : 'none'
          }}
        >
          <defs>
            <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset={`${percent}%`} stopColor={color} stopOpacity="1" />
              <stop offset={`${percent}%`} stopColor="rgba(255,255,255,0.04)" stopOpacity="0.15" />
            </linearGradient>
            {isFull && (
              <linearGradient id={`${gradId}-flow`} x1="0%" y1="0%" x2="100%" y2="100%" spreadMethod="reflect">
                <stop offset="0%" stopColor="#FFF4B8" />
                <stop offset="45%" stopColor={color} />
                <stop offset="80%" stopColor={color} />
                <stop offset="100%" stopColor="#FFF4B8" />
                <animate attributeName="x1" values="-100%;100%" dur="4s" repeatCount="indefinite" />
                <animate attributeName="x2" values="0%;200%" dur="4s" repeatCount="indefinite" />
              </linearGradient>
            )}
          </defs>

          {/* Star Polygon Path with Exact Geometric Alignment */}
          <path
            d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
            fill={isFull ? `url(#${gradId}-flow)` : percent > 0 ? `url(#${gradId})` : 'rgba(255, 255, 255, 0.02)'}
            stroke={percent > 0 ? color : 'rgba(100, 116, 139, 0.5)'}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    );
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-6 shadow-xs space-y-5">

      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <h4 className="text-lg font-black text-slate-900 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-500" />
            <span>Your Star Goals</span>
          </h4>
          <p className="text-xs text-slate-500 mt-0.5">
            Collect 5 stars in each level to unlock your next rank.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          {!isInactive && totalDownlineCount === 0 && (
            <span className="px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-200 text-slate-600 font-semibold text-[11px]">
              No team members yet
            </span>
          )}
          <div className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200 text-slate-700">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span className="font-bold">
              {isInactive ? 'Activate Kit First' : `Level ${currentLevelNumber} In Progress`}
            </span>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 1. HERO SPOTLIGHT: CURRENT LEVEL GOING ON (MAIN FEATURE CARD)              */}
      {/* ========================================================================= */}
      {currentLevelConfig && (() => {
        const count = getCountForLevel(currentLevelConfig.level);
        const { filledStars, nextStarIndex, nextStarPercent } = calculateStarProgress(
          count,
          currentLevelConfig.usersPerStar
        );
        const isTabActive = selectedLevel === currentLevelConfig.level;

        return (
          <div>
            <div
              onClick={() => onSelectLevel && onSelectLevel(isTabActive ? null : currentLevelConfig.level)}
              className={`p-5 sm:p-6 rounded-2xl transition-all cursor-pointer relative overflow-hidden group shadow-lg ${isTabActive
                ? 'bg-gradient-to-br from-[#022421] via-[#04433d] to-[#022e28] text-white border-2 border-amber-400 ring-4 ring-amber-400/20 shadow-teal-950/40'
                : 'bg-gradient-to-br from-[#022421] via-[#04433d] to-[#022e28] text-white border border-[#14b8a6]/40 hover:border-[#2dd4bf]/60 shadow-teal-950/30'
                }`}
            >
              {/* Radial ambient glow behind stars matching official level color */}
              <div
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full blur-3xl pointer-events-none"
                style={{ backgroundColor: `${currentLevelConfig.starColor.hex}1f` }}
              />

              <div className="relative z-10 space-y-2.5">

                {/* Top Row: Level & Stars Count + Bonus Tag */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-black px-3 py-1 rounded-lg bg-white/10 text-white border border-white/20">
                      Level {currentLevelConfig.level}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-300 bg-amber-500/20 px-2.5 py-1 rounded-full border border-amber-400/30">
                      <Zap className="w-3 h-3 text-amber-400" />
                      <span>Current Goal</span>
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    {currentLevelConfig.level === 1 ? (
                      <span className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-200 border border-emerald-400/30 font-bold text-[11px]">
                        Bonus: <strong className="text-white">₹300 per direct join</strong>
                      </span>
                    ) : currentLevelConfig.level === 2 ? (
                      <>
                        <span className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-200 border border-emerald-400/30 font-bold text-[11px]">
                          Bonus: <strong className="text-white">₹100 per Level 2 join</strong>
                        </span>
                        <span className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-200 border border-emerald-400/30 font-bold text-[11px]">
                          Reward: <strong className="text-white">₹{(currentLevelConfig.rewardAmount ?? 0).toLocaleString('en-IN')}</strong>
                        </span>
                      </>
                    ) : (
                      <span className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-200 border border-emerald-400/30 font-bold text-[11px]">
                        Reward: <strong className="text-white">₹{(currentLevelConfig.rewardAmount ?? 0).toLocaleString('en-IN')}</strong>
                      </span>
                    )}
                    <span className="text-teal-100 font-bold bg-white/10 px-3 py-1 rounded-lg border border-white/15">
                      {filledStars} of 5 Stars
                    </span>
                  </div>
                </div>

                {/* Level Title */}
                <div>
                  <h3 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white group-hover:text-amber-200 transition-colors flex items-center gap-2.5">
                    <span>{currentLevelConfig.name}</span>
                    <Award className="w-6 h-6 sm:w-7 sm:h-7 text-amber-400 shrink-0" />
                  </h3>
                </div>

                {/* Main Featured 5 Stars */}
                <div className="-mt-1 py-3.5 px-5 rounded-2xl bg-white/5 border border-white/10 shadow-inner flex items-center justify-around max-w-2xl mx-auto backdrop-blur-xs">
                  {[1, 2, 3, 4, 5].map((starIdx) =>
                    renderStar(
                      starIdx,
                      filledStars,
                      nextStarIndex,
                      nextStarPercent,
                      currentLevelConfig,
                      true
                    )
                  )}
                </div>

                {/* Progress bar towards current active level */}
                {filledStars < 5 ? (() => {
                  const computedLevelPercent =
                    currentLevelConfig.totalTarget > 0
                      ? Math.min(100, Math.round((count / currentLevelConfig.totalTarget) * 100))
                      : 0;
                  const levelProgressPercent =
                    currentLevelConfig.level === nextRankTargetLevel &&
                      typeof nextLevelProgressPercent === 'number'
                      ? Math.min(100, Math.max(0, nextLevelProgressPercent))
                      : computedLevelPercent;

                  return (
                    <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 space-y-2 max-w-2xl mx-auto">
                      <div className="flex items-center justify-between text-xs gap-2 flex-wrap">
                        <span className="flex items-center gap-1.5 text-teal-100 font-bold">
                          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                          <span>Progress to {currentLevelConfig.name}</span>
                        </span>
                        <span className="font-mono font-black text-amber-300 text-xs">
                          {levelProgressPercent}% Done
                        </span>
                      </div>
                      <div className="w-full h-2.5 rounded-full bg-[#011a18] overflow-hidden border border-[#0d9488]/40 shadow-inner">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-amber-400 to-amber-500 transition-all duration-500 shadow-md"
                          style={{ width: `${levelProgressPercent}%` }}
                        />
                      </div>
                    </div>
                  );
                })() : (
                  <div className="p-3 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-center max-w-2xl mx-auto">
                    <span className="text-xs font-bold text-emerald-300 flex items-center justify-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      <span>All 5 Stars Collected for Level {currentLevelConfig.level}</span>
                    </span>
                  </div>
                )}

              </div>
            </div>
          </div>
        );
      })()}

      {/* ========================================================================= */}
      {/* 2. COMPLETED PREVIOUS LEVELS ONLY                                         */}
      {/* ========================================================================= */}
      {clearedLevelConfigs.length > 0 && (
        <div className="space-y-3 pt-1">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Completed Levels ({clearedLevelConfigs.length})
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Cleared Levels */}
            {clearedLevelConfigs.map((lvl) => {
              const count = getCountForLevel(lvl.level);
              const { filledStars, nextStarIndex, nextStarPercent } = calculateStarProgress(count, lvl.usersPerStar);
              const isTabActive = selectedLevel === lvl.level;

              return (
                <div
                  key={lvl.level}
                  onClick={() => onSelectLevel && onSelectLevel(isTabActive ? null : lvl.level)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${isTabActive
                    ? 'bg-white border-2 border-emerald-500 shadow-md ring-2 ring-emerald-400/20'
                    : 'bg-slate-50/80 hover:bg-white border border-slate-200/90 hover:border-slate-300 shadow-2xs'
                    }`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-lg bg-white text-slate-700 border border-slate-200">
                        Level {lvl.level}
                      </span>
                      <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        <span>Completed</span>
                      </span>
                    </div>

                    <div>
                      <h5 className="font-extrabold text-base text-slate-900">
                        {lvl.name}
                      </h5>
                      <span className="text-[11px] text-slate-500">
                        All 5 stars collected{lvl.level === 1 ? ' • ₹300 per direct join' : ''}
                      </span>
                    </div>

                    {/* 5 Stars */}
                    <div className="py-2.5 px-3 rounded-xl bg-white border border-slate-200/80 shadow-2xs flex items-center justify-around">
                      {[1, 2, 3, 4, 5].map((starIdx) =>
                        renderStar(starIdx, filledStars, nextStarIndex, nextStarPercent, lvl, false)
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

    </div>
  );
};
