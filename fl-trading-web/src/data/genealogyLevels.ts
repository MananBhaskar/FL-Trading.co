// 5x5 Matrix 8-Level Genealogy & Star Configuration
import { RANKS_DATA } from './planData';

export interface GenealogyLevelConfig {
  level: number;
  name: string;
  shortName: string;
  usersPerStar: number;
  totalTarget: number;
  qualificationRule: string;
  rewardAmount: number;
  starColor: {
    text: string;
    fill: string;
    glow: string;
    bg: string;
    border: string;
    badge: string;
    tabActive: string;
    hex: string;
  };
}

export const GENEALOGY_LEVELS: GenealogyLevelConfig[] = [
  {
    level: 1,
    name: 'Star Leader',
    shortName: 'Star',
    usersPerStar: 1, // 5 / 5 = 1 user per star
    totalTarget: RANKS_DATA[0].teamSize,
    qualificationRule: 'Directly sponsor 5 associates who activate with the ₹1,500 Starter Kit.',
    rewardAmount: RANKS_DATA[0].generationIncome,
    starColor: {
      text: 'text-[#FFB020]',
      fill: 'fill-[#FFB020]',
      glow: 'drop-shadow-[0_0_10px_rgba(255,176,32,0.85)]',
      bg: 'bg-[#FFB020]/10',
      border: 'border-[#FFB020]/45',
      badge: 'bg-amber-50 text-amber-900 border-amber-300',
      tabActive: 'bg-[#FFB020] text-slate-950 font-black shadow-md shadow-[#FFB020]/25',
      hex: '#FFB020',
    },
  },
  {
    level: 2,
    name: 'Silver Leader',
    shortName: 'Silver',
    usersPerStar: 5, // 25 / 5 = 5 users per star
    totalTarget: RANKS_DATA[1].teamSize,
    qualificationRule: 'Help 5 direct frontline associates each achieve Star Leader (5 Star Leaders across 5 legs).',
    rewardAmount: RANKS_DATA[1].generationIncome,
    starColor: {
      text: 'text-[#A8B8CC]',
      fill: 'fill-[#A8B8CC]',
      glow: 'drop-shadow-[0_0_10px_rgba(168,184,204,0.85)]',
      bg: 'bg-[#A8B8CC]/10',
      border: 'border-[#A8B8CC]/45',
      badge: 'bg-slate-50 text-slate-800 border-slate-300',
      tabActive: 'bg-[#A8B8CC] text-slate-950 font-black shadow-md shadow-[#A8B8CC]/25',
      hex: '#A8B8CC',
    },
  },
  {
    level: 3,
    name: 'Gold Leader',
    shortName: 'Gold',
    usersPerStar: 25, // 125 / 5 = 25 users per star
    totalTarget: RANKS_DATA[2].teamSize,
    qualificationRule: 'Duplicate Star leadership so 5 associates achieve Silver Leader (5 Silver Leaders across 5 legs).',
    rewardAmount: RANKS_DATA[2].generationIncome,
    starColor: {
      text: 'text-[#FFD000]',
      fill: 'fill-[#FFD000]',
      glow: 'drop-shadow-[0_0_10px_rgba(255,208,0,0.85)]',
      bg: 'bg-[#FFD000]/10',
      border: 'border-[#FFD000]/45',
      badge: 'bg-yellow-50 text-yellow-900 border-yellow-300',
      tabActive: 'bg-[#FFD000] text-yellow-950 font-black shadow-md shadow-[#FFD000]/25',
      hex: '#FFD000',
    },
  },
  {
    level: 4,
    name: 'Ruby Leader',
    shortName: 'Ruby',
    usersPerStar: 125, // 625 / 5 = 125 users per star
    totalTarget: RANKS_DATA[3].teamSize,
    qualificationRule: 'Duplicate Silver leadership so 5 associates achieve Gold Leader (5 Gold Leaders across 5 legs).',
    rewardAmount: RANKS_DATA[3].generationIncome,
    starColor: {
      text: 'text-[#F12B62]',
      fill: 'fill-[#F12B62]',
      glow: 'drop-shadow-[0_0_10px_rgba(241,43,98,0.85)]',
      bg: 'bg-[#F12B62]/10',
      border: 'border-[#F12B62]/45',
      badge: 'bg-rose-50 text-rose-900 border-rose-300',
      tabActive: 'bg-[#F12B62] text-white font-black shadow-md shadow-[#F12B62]/25',
      hex: '#F12B62',
    },
  },
  {
    level: 5,
    name: 'Platinum Leader',
    shortName: 'Platinum',
    usersPerStar: 625, // 3,125 / 5 = 625 users per star
    totalTarget: RANKS_DATA[4].teamSize,
    qualificationRule: 'Duplicate Gold leadership so 5 associates achieve Ruby Leader (5 Ruby Leaders across 5 legs).',
    rewardAmount: RANKS_DATA[4].generationIncome,
    starColor: {
      text: 'text-[#20B8D5]',
      fill: 'fill-[#20B8D5]',
      glow: 'drop-shadow-[0_0_10px_rgba(32,184,213,0.85)]',
      bg: 'bg-[#20B8D5]/10',
      border: 'border-[#20B8D5]/45',
      badge: 'bg-cyan-50 text-cyan-900 border-cyan-300',
      tabActive: 'bg-[#20B8D5] text-slate-950 font-black shadow-md shadow-[#20B8D5]/25',
      hex: '#20B8D5',
    },
  },
  {
    level: 6,
    name: 'Diamond Leader',
    shortName: 'Diamond',
    usersPerStar: 3125, // 15,625 / 5 = 3,125 users per star
    totalTarget: RANKS_DATA[5].teamSize,
    qualificationRule: 'Duplicate Ruby leadership so 5 associates achieve Platinum Leader (5 Platinum Leaders across 5 legs).',
    rewardAmount: RANKS_DATA[5].generationIncome,
    starColor: {
      text: 'text-[#3985FF]',
      fill: 'fill-[#3985FF]',
      glow: 'drop-shadow-[0_0_10px_rgba(57,133,255,0.85)]',
      bg: 'bg-[#3985FF]/10',
      border: 'border-[#3985FF]/45',
      badge: 'bg-blue-50 text-blue-900 border-blue-300',
      tabActive: 'bg-[#3985FF] text-white font-black shadow-md shadow-[#3985FF]/25',
      hex: '#3985FF',
    },
  },
  {
    level: 7,
    name: 'Crown Leader',
    shortName: 'Crown',
    usersPerStar: 15625, // 78,125 / 5 = 15,625 users per star
    totalTarget: RANKS_DATA[6].teamSize,
    qualificationRule: 'Duplicate Platinum leadership so 5 associates achieve Diamond Leader (5 Diamond Leaders across 5 legs).',
    rewardAmount: RANKS_DATA[6].generationIncome,
    starColor: {
      text: 'text-[#A855F7]',
      fill: 'fill-[#A855F7]',
      glow: 'drop-shadow-[0_0_10px_rgba(168,85,247,0.85)]',
      bg: 'bg-[#A855F7]/10',
      border: 'border-[#A855F7]/45',
      badge: 'bg-purple-50 text-purple-900 border-purple-300',
      tabActive: 'bg-[#A855F7] text-white font-black shadow-md shadow-[#A855F7]/25',
      hex: '#A855F7',
    },
  },
  {
    level: 8,
    name: 'King Leader',
    shortName: 'King',
    usersPerStar: 78125, // 390,625 / 5 = 78,125 users per star
    totalTarget: RANKS_DATA[7].teamSize,
    qualificationRule: 'Duplicate Diamond leadership so 5 associates achieve Crown Leader (5 Crown Leaders across 5 legs).',
    rewardAmount: RANKS_DATA[7].generationIncome,
    starColor: {
      text: 'text-[#E6A817]',
      fill: 'fill-[#E6A817]',
      glow: 'drop-shadow-[0_0_10px_rgba(230,168,23,0.85)]',
      bg: 'bg-[#E6A817]/10',
      border: 'border-[#E6A817]/45',
      badge: 'bg-amber-50 text-amber-900 border-amber-300',
      tabActive: 'bg-[#E6A817] text-slate-950 font-black shadow-md shadow-[#E6A817]/25',
      hex: '#E6A817',
    },
  },
];

export function isActiveAssociate(member: any): boolean {
  if (!member) return false;
  if (member.isActivated === true) return true;
  const rawStatus = String(member.status || member.accountStatus || '').toUpperCase();
  return rawStatus === 'ACTIVE';
}

export function getActiveGenerationCount(
  lvlNum: number,
  generationBreakdown?: any[],
  allMembers: any[] = [],
  isInactive: boolean = false
): number {
  if (isInactive) return 0;
  const found = generationBreakdown?.find((g) => Number(g?.generation) === lvlNum);
  if (found && typeof found.activeCount === 'number') {
    return found.activeCount;
  }
  if (Array.isArray(allMembers) && allMembers.length > 0) {
    return allMembers.filter(
      (m) => Number(m?.generation || m?.level) === lvlNum && isActiveAssociate(m)
    ).length;
  }
  return found ? Number(found.count) || 0 : 0;
}

export function getSyncedLevelCount(options: {
  lvlNum: number;
  generationBreakdown?: any[];
  allMembers?: any[];
  activeDirectsCount?: number;
  activeTeamCount?: number;
  nextLevelNumber?: number;
  nextLevelActiveCount?: number;
  resolvedRankLevel?: number;
  isInactive?: boolean;
  includeRankCompletion?: boolean;
}): number {
  const {
    lvlNum,
    generationBreakdown,
    allMembers = [],
    activeDirectsCount,
    nextLevelNumber,
    nextLevelActiveCount,
    resolvedRankLevel,
    isInactive = false,
    includeRankCompletion = false,
  } = options;

  if (isInactive) return 0;

  let count = getActiveGenerationCount(lvlNum, generationBreakdown, allMembers, false);
  const hasBreakdownForLevel = Boolean(
    generationBreakdown?.some((g) => Number(g?.generation) === lvlNum && typeof g?.activeCount === 'number')
  );

  // Level 1 uses active directs only as a fallback when generationBreakdown does not provide Level 1
  if (lvlNum === 1 && !hasBreakdownForLevel && typeof activeDirectsCount === 'number') {
    count = activeDirectsCount;
  } else if (
    lvlNum >= 2 &&
    !hasBreakdownForLevel &&
    typeof nextLevelNumber === 'number' &&
    lvlNum === nextLevelNumber &&
    typeof nextLevelActiveCount === 'number'
  ) {
    // Only apply level-specific next-rank progress count, never cumulative team size
    count = nextLevelActiveCount;
  }

  if (includeRankCompletion && typeof resolvedRankLevel === 'number' && lvlNum <= resolvedRankLevel) {
    const target = GENEALOGY_LEVELS.find((l) => l.level === lvlNum)?.totalTarget ?? 5 * Math.pow(5, lvlNum - 1);
    count = Math.max(count, target);
  }

  return count;
}

export function getLevelConfig(levelNumber: number): GenealogyLevelConfig {
  const config = GENEALOGY_LEVELS.find((l) => l.level === Number(levelNumber));
  if (config) return config;
  return GENEALOGY_LEVELS[0];
}

export function calculateFilledStars(userCount: number, usersPerStar: number): number {
  if (!userCount || userCount <= 0 || !usersPerStar) return 0;
  return Math.min(5, Math.floor(userCount / usersPerStar));
}

export interface StarProgressDetail {
  filledStars: number;
  nextStarIndex: number;
  nextStarPercent: number;
}

export function calculateStarProgress(userCount: number, usersPerStar: number): StarProgressDetail {
  if (!userCount || userCount <= 0 || !usersPerStar) {
    return {
      filledStars: 0,
      nextStarIndex: 1,
      nextStarPercent: 0,
    };
  }

  const filledStars = Math.min(5, Math.floor(userCount / usersPerStar));
  if (filledStars >= 5) {
    return {
      filledStars: 5,
      nextStarIndex: 5,
      nextStarPercent: 100,
    };
  }

  const nextStarIndex = filledStars + 1;
  const remainder = userCount % usersPerStar;
  const nextStarPercent = Math.min(100, Math.max(0, (remainder / usersPerStar) * 100));

  return {
    filledStars,
    nextStarIndex,
    nextStarPercent,
  };
}

export interface ProgressionStatus {
  clearedLevelNumbers: number[];
  currentLevelNumber: number;
  nextLevelNumber: number;
  visibleLevels: GenealogyLevelConfig[];
}

/**
 * Calculates which levels to show based on user rules:
 * - Only previously cleared levels
 * - Current level in progress
 * - Next level target
 * - Do NOT show all levels at once!
 */
export function getProgressionStatus(
  getCountForLevel: (level: number) => number,
  isInactive: boolean = false
): ProgressionStatus {
  if (isInactive) {
    return {
      clearedLevelNumbers: [],
      currentLevelNumber: 1,
      nextLevelNumber: 2,
      visibleLevels: [GENEALOGY_LEVELS[0], GENEALOGY_LEVELS[1]],
    };
  }

  const clearedLevelNumbers: number[] = [];
  let currentLevelNumber = 1;

  for (let l = 1; l <= 8; l++) {
    const config = GENEALOGY_LEVELS.find((item) => item.level === l)!;
    const count = getCountForLevel(l);
    const stars = calculateFilledStars(count, config.usersPerStar);

    if (stars === 5) {
      clearedLevelNumbers.push(l);
    } else {
      currentLevelNumber = l;
      break;
    }
  }

  // If all 8 levels are cleared
  if (clearedLevelNumbers.length === 8) {
    currentLevelNumber = 8;
  }

  // Next level is currentLevelNumber + 1 (capped at 8)
  const nextLevelNumber = Math.min(8, currentLevelNumber + 1);

  // Visible levels: all previously cleared levels + current level + next level
  const visibleLevelSet = new Set<number>([
    ...clearedLevelNumbers,
    currentLevelNumber,
  ]);

  if (currentLevelNumber < 8) {
    visibleLevelSet.add(nextLevelNumber);
  }

  const visibleLevels = GENEALOGY_LEVELS.filter((lvl) => visibleLevelSet.has(lvl.level));

  return {
    clearedLevelNumbers,
    currentLevelNumber,
    nextLevelNumber,
    visibleLevels,
  };
}
