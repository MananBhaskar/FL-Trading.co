import { RANKS_DATA } from '@/data/planData';

export type RankEntry = (typeof RANKS_DATA)[number];

export interface ResolveRankInput {
  isInactive?: boolean;
  rankName?: string | null;
  officialLevel?: number | null;
  nextRankLevel?: number | null;
  directCount?: number | null;
}

export interface ResolvedMemberRank {
  level: number;
  isRanked: boolean;
  isMaxRank: boolean;
  matchedRank: RankEntry | null;
  nextRankInfo: RankEntry | null;
  displayTitle: string;
}

/** Match an official rank name ("Star", "Star Leader", etc.) against RANKS_DATA. */
export function parseOfficialRank(rankName?: string | null): RankEntry | null {
  if (!rankName) return null;
  const normalized = rankName.replace(/\s+(leader|star|rank|level)$/i, '').trim().toLowerCase();
  if (!normalized) return null;
  return RANKS_DATA.find((r) => r.rank.toLowerCase() === normalized) || null;
}

/**
 * Format any official rank ("Star", "Silver", ..., "King") consistently as
 * "Star Leader", "Silver Leader", etc. for UI headings and badges.
 */
export function formatLeaderRank(
  rankName?: string | null,
  fallback = 'Star Leader'
): string {
  const clean = String(rankName || '').trim();
  if (!clean) return fallback;
  const base = clean.replace(/\s+(leader|star|rank|level)$/i, '').trim();
  if (!base) return fallback;
  return `${base} Leader`;
}

/**
 * Resolve an active associate's leadership rank cleanly across dashboard, navbar,
 * team genealogy, and rewards views without treating "Registered Associate" as ranked.
 */
export function resolveMemberRank({
  isInactive = false,
  rankName,
  officialLevel,
  nextRankLevel,
  directCount = 0,
}: ResolveRankInput): ResolvedMemberRank {
  if (isInactive) {
    return {
      level: 0,
      isRanked: false,
      isMaxRank: false,
      matchedRank: null,
      nextRankInfo: RANKS_DATA[0],
      displayTitle: 'Unranked',
    };
  }

  const levelFromName = parseOfficialRank(rankName)?.level ?? 0;
  const levelFromExplicit =
    typeof officialLevel === 'number' && officialLevel >= 1 && officialLevel <= RANKS_DATA.length
      ? officialLevel
      : 0;
  // Backend getUserRankProgress sets nextRank.level = currentLevel + 1 (so >= 2 implies level >= 1 achieved)
  const levelFromNextRank =
    typeof nextRankLevel === 'number' && nextRankLevel >= 2 ? nextRankLevel - 1 : 0;
  // Active members with 5+ active direct referrals qualify for at least Star Leader (Level 1)
  const levelFromDirects = Number(directCount || 0) >= 5 ? 1 : 0;

  const resolvedLevel = Math.min(
    RANKS_DATA.length,
    Math.max(levelFromName, levelFromExplicit, levelFromNextRank, levelFromDirects)
  );

  const matchedRank =
    resolvedLevel > 0 ? RANKS_DATA.find((r) => r.level === resolvedLevel) || null : null;
  const nextRankInfo = matchedRank
    ? RANKS_DATA.find((r) => r.level === matchedRank.level + 1) ?? null
    : RANKS_DATA[0];
  const isMaxRank = Boolean(matchedRank && !nextRankInfo);

  return {
    level: matchedRank?.level ?? 0,
    isRanked: Boolean(matchedRank),
    isMaxRank,
    matchedRank,
    nextRankInfo,
    displayTitle: matchedRank ? `${matchedRank.rank} Leader` : 'Unranked',
  };
}
