export interface DayProgress {
  dayName: 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun';
  fullName: string;
  dateStr: string;
  isToday: boolean;
  isPast: boolean;
  isFuture: boolean;
}

export interface WithdrawalSourceItem {
  id: string;
  date: string;
  sourceType: 'Generation Bonus' | 'Repurchase BV Bonus';
  level: number;
  levelName: string; // e.g. "Level 1" | "Level 2" | "Level 3"
  associateId: string;
  associateName: string;
  description: string;
  calculationNote: string;
  amount: number;
  status: 'Accrued for Weekly Closing' | 'Accrued for Sunday Auto-Credit' | 'Settled';
}

export interface CurrentWeekProgress {
  weekNumber: number;
  year: number;
  startDateFormatted: string; // e.g. "23 Nov 2026"
  endDateFormatted: string;   // e.g. "29 Nov 2026"
  dateRangeLabel: string;     // e.g. "23 Nov – 29 Nov 2026"
  
  // 1. Total Generation progress this week
  generationCount: number;    // Associates joined in generations 1-8 this week
  generationAmount: number;   // Income from generation bonuses (₹)
  generationBreakdownLabel: string; // e.g. "5 L1 (₹1,500) • 6 L2 (₹600) • 5 L3 (₹200)"

  // 2. BV progress this week
  bvVolume: number;           // Total Business Volume points collected this week
  bvAmount: number;           // Income from BV repurchase (8% = ₹8/pack)
  repurchasePacks: number;    // Number of packs repurchased this week

  // 3. Amount for withdrawal collected to date
  withdrawalAmount: number;   // Total withdrawable earnings collected this week
  carriedForwardIn?: number;  // Unclaimed balance carried forward from previous < ₹1,000 weeks
  
  // Weekly status
  isClosed: boolean;
  closingTargetIST: string;

  // Granular line-item source breakdown
  sources: WithdrawalSourceItem[];
}

export type PastWeeklyVaultStatus =
  | 'Carried Forward (Below ₹1,000)'
  | 'Ready to Withdraw'
  | 'Ready to Claim'
  | 'Pending Approval'
  | 'Approved (Processing Payout)'
  | 'Credited to Bank Account'
  | 'Rejected'
  | 'Auto-Credited to Bank Account'
  | 'Processing Bank Credit'
  | 'Failed'
  | 'Settled';

export interface PastWeeklyVaultRecord {
  id: string;
  weekNumber: number;
  year: number;
  dateRange: string;
  closedOn: string;
  
  // Progress achieved in that week
  generationCount: number;
  generationAmount: number;
  bvVolume: number;
  bvAmount: number;
  repurchasePacks: number;
  
  // Final Weekly Withdrawal / Claim
  totalWithdrawalAmount: number;
  carriedForwardAmount?: number;
  deductions: number; // 0 for zero deductions
  netCreditedAmount: number;
  
  // Claim & Admin Approval Status
  status: PastWeeklyVaultStatus;
  withdrawalId?: string | number;
  rejectionReason?: string;
  bankName: string;
  maskedAccount: string;
  ifsc: string;
  utrNumber: string;
  disbursedAt: string;

  // Source list for this past week
  sources?: WithdrawalSourceItem[];
}

/**
 * Computes ISO week number (Monday-Sunday) for a given date
 */
export function getISOWeekNumber(refDate: Date = new Date()): { weekNumber: number; year: number } {
  const date = new Date(Date.UTC(refDate.getFullYear(), refDate.getMonth(), refDate.getDate()));
  const dayNum = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
  const weekNumber = Math.ceil(((date.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return { weekNumber, year: date.getUTCFullYear() };
}

/**
 * Parses common member date strings ("01 Dec 2026", "01/12/2026", ISO strings)
 * without DD/MM vs MM/DD ambiguity.
 */
export function parseFlexibleDate(input?: string | Date | null): Date | null {
  if (!input) return null;
  if (input instanceof Date) {
    return Number.isNaN(input.getTime()) ? null : input;
  }

  const raw = String(input).trim();
  if (!raw || raw.toLowerCase() === 'recent' || raw === '—') return null;

  const ddmmyyyy = raw.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  if (ddmmyyyy) {
    const day = Number(ddmmyyyy[1]);
    const month = Number(ddmmyyyy[2]);
    const year = Number(ddmmyyyy[3]);
    if (month >= 1 && month <= 12 && day >= 1 && day <= 31) {
      return new Date(year, month - 1, day);
    }
  }

  const yyyymmdd = raw.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (yyyymmdd) {
    return new Date(Number(yyyymmdd[1]), Number(yyyymmdd[2]) - 1, Number(yyyymmdd[3]));
  }

  const parsed = new Date(raw);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function getWeekMondayUtcMs(date: Date): number {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = d.getDay(); // 0 = Sun, 1 = Mon, ... 6 = Sat
  const diffToMonday = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diffToMonday);
  return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
}

/**
 * Computes the 1-based week number for a logged-in member relative to their joining week
 * (Monday-Sunday cycles). Falls back to Week 1 when `joinedDate` is unavailable.
 */
export function getMemberWeekNumber(
  refDate: Date = new Date(),
  joinedDate?: string | Date | null
): number {
  const parsedJoined = parseFlexibleDate(joinedDate);
  if (!parsedJoined) return 1;

  const targetMondayMs = getWeekMondayUtcMs(refDate);
  const joinedMondayMs = getWeekMondayUtcMs(parsedJoined);
  const msPerWeek = 7 * 24 * 60 * 60 * 1000;
  const diffWeeks = Math.round((targetMondayMs - joinedMondayMs) / msPerWeek);

  return Math.max(1, diffWeeks + 1);
}

/**
 * Returns dynamic date range and day tracker for the current week in Indian Standard Time
 */
export function getCurrentWeekTimeline(refDate: Date = new Date()): {
  weekDays: DayProgress[];
  startDate: Date;
  endDate: Date;
  dateRangeLabel: string;
  todayName: string;
  daysRemaining: number;
} {
  const current = new Date(refDate);
  const day = current.getDay(); // 0 = Sun, 1 = Mon, ... 6 = Sat
  
  const diffToMonday = day === 0 ? -6 : 1 - day;
  
  const monday = new Date(current);
  monday.setDate(current.getDate() + diffToMonday);
  monday.setHours(0, 0, 0, 0);

  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  sunday.setHours(23, 59, 59, 999);

  const dayNames: Array<'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun'> = [
    'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'
  ];
  const fullNames = [
    'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'
  ];

  const currentDayIndex = day === 0 ? 6 : day - 1; // 0 for Mon ... 6 for Sun

  const weekDays: DayProgress[] = dayNames.map((dName, idx) => {
    const dayDate = new Date(monday);
    dayDate.setDate(monday.getDate() + idx);
    const dayOfMonth = dayDate.getDate();
    const monthName = dayDate.toLocaleString('en-IN', { month: 'short' });

    return {
      dayName: dName,
      fullName: fullNames[idx],
      dateStr: `${dayOfMonth} ${monthName}`,
      isToday: idx === currentDayIndex,
      isPast: idx < currentDayIndex,
      isFuture: idx > currentDayIndex,
    };
  });

  const startStr = `${monday.getDate()} ${monday.toLocaleString('en-IN', { month: 'short' })}`;
  const endStr = `${sunday.getDate()} ${sunday.toLocaleString('en-IN', { month: 'short' })} ${sunday.getFullYear()}`;

  return {
    weekDays,
    startDate: monday,
    endDate: sunday,
    dateRangeLabel: `${startStr} – ${endStr}`,
    todayName: fullNames[currentDayIndex],
    daysRemaining: 6 - currentDayIndex,
  };
}

/**
 * Calculates remaining countdown to the nearest Sunday 23:59:59 IST
 */
export function calculateSundayMidnightCountdown(refDate: Date = new Date()): {
  days: number;
  hours: number;
  mins: number;
  secs: number;
} {
  const now = refDate.getTime();
  const current = new Date(refDate);
  const day = current.getDay(); // 0 is Sun

  let daysUntilSunday = (7 - day) % 7;
  const target = new Date(current);
  target.setDate(current.getDate() + daysUntilSunday);
  target.setHours(23, 59, 59, 999);

  const diff = Math.max(0, target.getTime() - now);

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const mins = Math.floor((diff / (1000 * 60)) % 60);
  const secs = Math.floor((diff / 1000) % 60);

  return { days, hours, mins, secs };
}

/**
 * Mock Granular Source Items of where the current week's withdrawal amount has been collected from
 * Total sums to exactly ₹2,700 (Generation: ₹2,300 + BV: ₹400)
 */
export const MOCK_CURRENT_WEEK_SOURCES: WithdrawalSourceItem[] = [
  // Generation Bonuses - Level 1 (5 x ₹300 = ₹1,500)
  {
    id: 'SRC-GEN-101',
    date: '23 Nov 2026',
    sourceType: 'Generation Bonus',
    level: 1,
    levelName: 'Level 1 (Direct)',
    associateId: 'SSH-1011',
    associateName: 'Priya Sharma',
    description: 'Starter Kit Activation',
    calculationNote: 'Level 1 Direct Sponsor Bonus @ ₹300',
    amount: 300,
    status: 'Accrued for Sunday Auto-Credit',
  },
  {
    id: 'SRC-GEN-102',
    date: '23 Nov 2026',
    sourceType: 'Generation Bonus',
    level: 1,
    levelName: 'Level 1 (Direct)',
    associateId: 'SSH-1012',
    associateName: 'Rohit Bansal',
    description: 'Starter Kit Activation',
    calculationNote: 'Level 1 Direct Sponsor Bonus @ ₹300',
    amount: 300,
    status: 'Accrued for Sunday Auto-Credit',
  },
  {
    id: 'SRC-GEN-103',
    date: '23 Nov 2026',
    sourceType: 'Generation Bonus',
    level: 1,
    levelName: 'Level 1 (Direct)',
    associateId: 'SSH-1013',
    associateName: 'Ananya Deshmukh',
    description: 'Starter Kit Activation',
    calculationNote: 'Level 1 Direct Sponsor Bonus @ ₹300',
    amount: 300,
    status: 'Accrued for Sunday Auto-Credit',
  },
  {
    id: 'SRC-GEN-104',
    date: '23 Nov 2026',
    sourceType: 'Generation Bonus',
    level: 1,
    levelName: 'Level 1 (Direct)',
    associateId: 'SSH-1014',
    associateName: 'Vikram Malhotra',
    description: 'Starter Kit Activation',
    calculationNote: 'Level 1 Direct Sponsor Bonus @ ₹300',
    amount: 300,
    status: 'Accrued for Sunday Auto-Credit',
  },
  {
    id: 'SRC-GEN-105',
    date: '23 Nov 2026',
    sourceType: 'Generation Bonus',
    level: 1,
    levelName: 'Level 1 (Direct)',
    associateId: 'SSH-1015',
    associateName: 'Neha Aggarwal',
    description: 'Starter Kit Activation',
    calculationNote: 'Level 1 Direct Sponsor Bonus @ ₹300',
    amount: 300,
    status: 'Accrued for Sunday Auto-Credit',
  },

  // Generation Bonuses - Level 2 (6 x ₹100 = ₹600)
  {
    id: 'SRC-GEN-201',
    date: '23 Nov 2026',
    sourceType: 'Generation Bonus',
    level: 2,
    levelName: 'Level 2',
    associateId: 'SSH-201',
    associateName: 'Kavita Rao',
    description: 'Starter Kit Activation',
    calculationNote: 'Level 2 Matrix Bonus @ ₹100',
    amount: 100,
    status: 'Accrued for Sunday Auto-Credit',
  },
  {
    id: 'SRC-GEN-202',
    date: '23 Nov 2026',
    sourceType: 'Generation Bonus',
    level: 2,
    levelName: 'Level 2',
    associateId: 'SSH-202',
    associateName: 'Sunita Joshi',
    description: 'Starter Kit Activation',
    calculationNote: 'Level 2 Matrix Bonus @ ₹100',
    amount: 100,
    status: 'Accrued for Sunday Auto-Credit',
  },
  {
    id: 'SRC-GEN-203',
    date: '23 Nov 2026',
    sourceType: 'Generation Bonus',
    level: 2,
    levelName: 'Level 2',
    associateId: 'SSH-203',
    associateName: 'Manoj Kumar',
    description: 'Starter Kit Activation',
    calculationNote: 'Level 2 Matrix Bonus @ ₹100',
    amount: 100,
    status: 'Accrued for Sunday Auto-Credit',
  },
  {
    id: 'SRC-GEN-204',
    date: '23 Nov 2026',
    sourceType: 'Generation Bonus',
    level: 2,
    levelName: 'Level 2',
    associateId: 'SSH-204',
    associateName: 'Rajesh Verma',
    description: 'Starter Kit Activation',
    calculationNote: 'Level 2 Matrix Bonus @ ₹100',
    amount: 100,
    status: 'Accrued for Sunday Auto-Credit',
  },
  {
    id: 'SRC-GEN-205',
    date: '23 Nov 2026',
    sourceType: 'Generation Bonus',
    level: 2,
    levelName: 'Level 2',
    associateId: 'SSH-205',
    associateName: 'Pooja Nair',
    description: 'Starter Kit Activation',
    calculationNote: 'Level 2 Matrix Bonus @ ₹100',
    amount: 100,
    status: 'Accrued for Sunday Auto-Credit',
  },
  {
    id: 'SRC-GEN-206',
    date: '23 Nov 2026',
    sourceType: 'Generation Bonus',
    level: 2,
    levelName: 'Level 2',
    associateId: 'SSH-206',
    associateName: 'Deepak Singh',
    description: 'Starter Kit Activation',
    calculationNote: 'Level 2 Matrix Bonus @ ₹100',
    amount: 100,
    status: 'Accrued for Sunday Auto-Credit',
  },

  // Generation Bonuses - Level 3 (5 x ₹40 = ₹200)
  {
    id: 'SRC-GEN-301',
    date: '23 Nov 2026',
    sourceType: 'Generation Bonus',
    level: 3,
    levelName: 'Level 3',
    associateId: 'SSH-301',
    associateName: 'Amit Shah',
    description: 'Starter Kit Activation',
    calculationNote: 'Level 3 Generation Bonus @ ₹40',
    amount: 40,
    status: 'Accrued for Sunday Auto-Credit',
  },
  {
    id: 'SRC-GEN-302',
    date: '23 Nov 2026',
    sourceType: 'Generation Bonus',
    level: 3,
    levelName: 'Level 3',
    associateId: 'SSH-302',
    associateName: 'Suresh Patel',
    description: 'Starter Kit Activation',
    calculationNote: 'Level 3 Generation Bonus @ ₹40',
    amount: 40,
    status: 'Accrued for Sunday Auto-Credit',
  },
  {
    id: 'SRC-GEN-303',
    date: '23 Nov 2026',
    sourceType: 'Generation Bonus',
    level: 3,
    levelName: 'Level 3',
    associateId: 'SSH-303',
    associateName: 'Meena Gupta',
    description: 'Starter Kit Activation',
    calculationNote: 'Level 3 Generation Bonus @ ₹40',
    amount: 40,
    status: 'Accrued for Sunday Auto-Credit',
  },
  {
    id: 'SRC-GEN-304',
    date: '23 Nov 2026',
    sourceType: 'Generation Bonus',
    level: 3,
    levelName: 'Level 3',
    associateId: 'SSH-304',
    associateName: 'Harish Joshi',
    description: 'Starter Kit Activation',
    calculationNote: 'Level 3 Generation Bonus @ ₹40',
    amount: 40,
    status: 'Accrued for Sunday Auto-Credit',
  },
  {
    id: 'SRC-GEN-305',
    date: '23 Nov 2026',
    sourceType: 'Generation Bonus',
    level: 3,
    levelName: 'Level 3',
    associateId: 'SSH-305',
    associateName: 'Ritu Sen',
    description: 'Starter Kit Activation',
    calculationNote: 'Level 3 Generation Bonus @ ₹40',
    amount: 40,
    status: 'Accrued for Sunday Auto-Credit',
  },

  // Repurchase BV Bonuses (5 orders = 50 packs x ₹8 = ₹400)
  {
    id: 'SRC-BV-001',
    date: '23 Nov 2026',
    sourceType: 'Repurchase BV Bonus',
    level: 1,
    levelName: 'Level 1 (Direct)',
    associateId: 'SSH-1011',
    associateName: 'Priya Sharma',
    description: '12 Packs Repurchase (3 × 4-Packs • 300 BV)',
    calculationNote: '8% Repurchase Commission (12 packs × ₹8)',
    amount: 96,
    status: 'Accrued for Sunday Auto-Credit',
  },
  {
    id: 'SRC-BV-002',
    date: '23 Nov 2026',
    sourceType: 'Repurchase BV Bonus',
    level: 1,
    levelName: 'Level 1 (Direct)',
    associateId: 'SSH-1012',
    associateName: 'Rohit Bansal',
    description: '10 Packs Repurchase (250 BV)',
    calculationNote: '8% Repurchase Commission (10 packs × ₹8)',
    amount: 80,
    status: 'Accrued for Sunday Auto-Credit',
  },
  {
    id: 'SRC-BV-003',
    date: '23 Nov 2026',
    sourceType: 'Repurchase BV Bonus',
    level: 1,
    levelName: 'Level 1 (Direct)',
    associateId: 'SSH-1013',
    associateName: 'Ananya Deshmukh',
    description: '10 Packs Repurchase (250 BV)',
    calculationNote: '8% Repurchase Commission (10 packs × ₹8)',
    amount: 80,
    status: 'Accrued for Sunday Auto-Credit',
  },
  {
    id: 'SRC-BV-004',
    date: '23 Nov 2026',
    sourceType: 'Repurchase BV Bonus',
    level: 2,
    levelName: 'Level 2',
    associateId: 'SSH-201',
    associateName: 'Kavita Rao',
    description: '10 Packs Repurchase (250 BV)',
    calculationNote: '8% Repurchase Commission (10 packs × ₹8)',
    amount: 80,
    status: 'Accrued for Sunday Auto-Credit',
  },
  {
    id: 'SRC-BV-005',
    date: '23 Nov 2026',
    sourceType: 'Repurchase BV Bonus',
    level: 2,
    levelName: 'Level 2',
    associateId: 'SSH-202',
    associateName: 'Sunita Joshi',
    description: '8 Packs Repurchase (200 BV)',
    calculationNote: '8% Repurchase Commission (8 packs × ₹8)',
    amount: 64,
    status: 'Accrued for Sunday Auto-Credit',
  },
];

/**
 * Returns dynamic current week's empty/initial collective progress based on current IST week
 * and the logged-in user's joining week.
 */
export function getMockCurrentWeekData(
  isInactive: boolean,
  refDate: Date = new Date(),
  joinedDate?: string | Date | null
): CurrentWeekProgress {
  const timeline = getCurrentWeekTimeline(refDate);
  const weekNumber = getMemberWeekNumber(timeline.startDate, joinedDate);
  const year = timeline.startDate.getFullYear();
  const startDateFormatted = `${timeline.startDate.getDate()} ${timeline.startDate.toLocaleString('en-IN', { month: 'short' })} ${timeline.startDate.getFullYear()}`;
  const endDateFormatted = `${timeline.endDate.getDate()} ${timeline.endDate.toLocaleString('en-IN', { month: 'short' })} ${timeline.endDate.getFullYear()}`;
  const closingTargetIST = `Sunday, ${endDateFormatted} at 11:59:59 PM IST`;

  if (isInactive) {
    return {
      weekNumber,
      year,
      startDateFormatted,
      endDateFormatted,
      dateRangeLabel: timeline.dateRangeLabel,
      generationCount: 0,
      generationAmount: 0,
      generationBreakdownLabel: 'Account activation required',
      bvVolume: 0,
      bvAmount: 0,
      repurchasePacks: 0,
      withdrawalAmount: 0,
      isClosed: false,
      closingTargetIST,
      sources: [],
    };
  }

  return {
    weekNumber,
    year,
    startDateFormatted,
    endDateFormatted,
    dateRangeLabel: timeline.dateRangeLabel,
    generationCount: 0,
    generationAmount: 0,
    generationBreakdownLabel: 'Weekly commissions sync in real time',
    bvVolume: 0,
    bvAmount: 0,
    repurchasePacks: 0,
    withdrawalAmount: 0,
    isClosed: false,
    closingTargetIST,
    sources: [],
  };
}

/**
 * Historical Closed Weekly Vaults (Archive of past weeks)
 * When a week closes at Sunday midnight, it moves here (no autopay):
 * - >= ₹1,000 unlocks "Claim Now" -> sends request for Admin approval
 * - < ₹1,000 carries forward to the next week
 */
export const MOCK_PAST_WEEKLY_VAULTS: PastWeeklyVaultRecord[] = [
  {
    id: 'VAULT-W46-2026',
    weekNumber: 46,
    year: 2026,
    dateRange: '16 Nov 2026 – 22 Nov 2026',
    closedOn: 'Sunday, 22 Nov 2026 at 11:59:59 PM IST',
    generationCount: 21,
    generationAmount: 3240,
    bvVolume: 2750,
    bvAmount: 880,
    repurchasePacks: 110,
    totalWithdrawalAmount: 4120,
    deductions: 0,
    netCreditedAmount: 4120,
    status: 'Ready to Claim',
    bankName: 'HDFC Bank',
    maskedAccount: '•••• •••• 9103',
    ifsc: 'HDFC0001234',
    utrNumber: '',
    disbursedAt: 'Awaiting Claim',
  },
  {
    id: 'VAULT-W45-2026',
    weekNumber: 45,
    year: 2026,
    dateRange: '09 Nov 2026 – 15 Nov 2026',
    closedOn: 'Sunday, 15 Nov 2026 at 11:59:59 PM IST',
    generationCount: 34,
    generationAmount: 4880,
    bvVolume: 4100,
    bvAmount: 1312,
    repurchasePacks: 164,
    totalWithdrawalAmount: 6192,
    deductions: 0,
    netCreditedAmount: 6192,
    status: 'Pending Approval',
    bankName: 'HDFC Bank',
    maskedAccount: '•••• •••• 9103',
    ifsc: 'HDFC0001234',
    utrNumber: '',
    disbursedAt: 'Pending Admin Approval',
  },
  {
    id: 'VAULT-W44-2026',
    weekNumber: 44,
    year: 2026,
    dateRange: '02 Nov 2026 – 08 Nov 2026',
    closedOn: 'Sunday, 08 Nov 2026 at 11:59:59 PM IST',
    generationCount: 3,
    generationAmount: 480,
    bvVolume: 500,
    bvAmount: 160,
    repurchasePacks: 20,
    totalWithdrawalAmount: 640,
    carriedForwardAmount: 640,
    deductions: 0,
    netCreditedAmount: 0,
    status: 'Carried Forward (Below ₹1,000)',
    bankName: 'HDFC Bank',
    maskedAccount: '•••• •••• 9103',
    ifsc: 'HDFC0001234',
    utrNumber: '—',
    disbursedAt: 'Carried forward to Week 45',
  },
  {
    id: 'VAULT-W43-2026',
    weekNumber: 43,
    year: 2026,
    dateRange: '26 Oct 2026 – 01 Nov 2026',
    closedOn: 'Sunday, 01 Nov 2026 at 11:59:59 PM IST',
    generationCount: 15,
    generationAmount: 2100,
    bvVolume: 1875,
    bvAmount: 600,
    repurchasePacks: 75,
    totalWithdrawalAmount: 2700,
    deductions: 0,
    netCreditedAmount: 2700,
    status: 'Credited to Bank Account',
    bankName: 'HDFC Bank',
    maskedAccount: '•••• •••• 9103',
    ifsc: 'HDFC0001234',
    utrNumber: 'UTR-202611016890-IMPS',
    disbursedAt: 'Monday, 02 Nov 2026, 04:15:00 PM IST',
  },
];
