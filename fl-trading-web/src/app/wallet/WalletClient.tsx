'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Clock, 
  Calendar, 
  Sparkles, 
  CheckCircle2, 
  ShieldCheck, 
  ArrowRight, 
  Lock, 
  Check, 
  Layers, 
  ShoppingBag,
  Award, 
  Wallet, 
  Building2, 
  RefreshCw, 
  AlertCircle,
  Archive,
  Search,
  Filter,
  ChevronDown,
  ChevronUp,
  FileText,
  Send,
  Loader2,
  XCircle
} from 'lucide-react';
import { MemberLayout } from '@/components/MemberLayout';
import { useApp } from '@/context/AppContext';
import { api } from '@/lib/api';
import { walletService } from '@/services/wallet';
import { extractErrorMessage, normalizeThrownError } from '@/lib/errorUtils';
import { 
  getCurrentWeekTimeline, 
  calculateSundayMidnightCountdown, 
  getMockCurrentWeekData, 
  getMemberWeekNumber,
  PastWeeklyVaultRecord,
  PastWeeklyVaultStatus,
  CurrentWeekProgress,
  WithdrawalSourceItem
} from '@/data/weeklyVaultData';
import { MIN_WITHDRAWAL_LIMIT } from '@/types/wallet';
import type { VaultSourceApiItem, Vault2PastWeekApi } from '@/types/wallet';

function normalizeVault2Status(
  rawStatus: string | undefined,
  amount: number,
  utrNumber?: string
): PastWeeklyVaultStatus {
  const s = String(rawStatus || '').trim();
  const upper = s.toUpperCase();

  if (
    upper === 'CARRIED_FORWARD' ||
    s === 'Carried Forward (Below ₹1,000)' ||
    upper.includes('CARRIED')
  ) {
    return 'Carried Forward (Below ₹1,000)';
  }
  if (
    upper === 'PENDING_APPROVAL' ||
    upper === 'REQUESTED' ||
    upper === 'PROCESSING' ||
    s === 'Pending Approval' ||
    s === 'Processing Bank Credit'
  ) {
    return 'Pending Approval';
  }
  if (upper === 'APPROVED' || s === 'Approved (Processing Payout)') {
    return 'Approved (Processing Payout)';
  }
  if (upper === 'REJECTED' || s === 'Rejected') {
    return 'Rejected';
  }
  if (upper === 'FAILED' || s === 'Failed') {
    return 'Failed';
  }
  if (
    upper === 'PAID' ||
    upper === 'SETTLED' ||
    s === 'Settled' ||
    s === 'Credited to Bank Account' ||
    s === 'Auto-Credited to Bank Account'
  ) {
    return 'Credited to Bank Account';
  }
  if (
    upper === 'CLAIMABLE' ||
    upper === 'READY_TO_CLAIM' ||
    upper === 'READY_TO_WITHDRAW' ||
    s === 'Ready to Claim' ||
    s === 'Ready to Withdraw'
  ) {
    return amount >= MIN_WITHDRAWAL_LIMIT ? 'Ready to Withdraw' : 'Carried Forward (Below ₹1,000)';
  }

  if (utrNumber && utrNumber !== '—' && utrNumber !== 'Pending UTR') {
    return 'Credited to Bank Account';
  }
  return amount >= MIN_WITHDRAWAL_LIMIT ? 'Ready to Withdraw' : 'Carried Forward (Below ₹1,000)';
}

function getClaimedFallbackStorageKey(memberKey?: string): string {
  return `ssh_claimed_vaults_${memberKey || 'member'}`;
}

function getLocallyClaimedVaultIds(memberKey?: string): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(getClaimedFallbackStorageKey(memberKey));
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

function addLocallyClaimedVaultId(memberKey: string | undefined, vaultId: string) {
  if (typeof window === 'undefined') return;
  try {
    const existing = new Set(getLocallyClaimedVaultIds(memberKey));
    existing.add(vaultId);
    localStorage.setItem(getClaimedFallbackStorageKey(memberKey), JSON.stringify(Array.from(existing)));
  } catch {
    // ignore storage errors
  }
}

function removeLocallyClaimedVaultId(memberKey: string | undefined, vaultId: string) {
  if (typeof window === 'undefined') return;
  try {
    const existing = getLocallyClaimedVaultIds(memberKey).filter((id) => id !== vaultId);
    localStorage.setItem(getClaimedFallbackStorageKey(memberKey), JSON.stringify(existing));
  } catch {
    // ignore storage errors
  }
}

function isRealBankAccount(num?: string | null): boolean {
  const clean = String(num || '').trim();
  if (!clean) return false;
  const upper = clean.toUpperCase();
  return upper !== 'NOT REGISTERED' && upper !== 'MASKED' && upper !== 'XXXXXXSKED';
}

function getSafeBankName(bankName?: string | null, account?: string | null): string {
  if (!isRealBankAccount(account)) return 'Bank Not Registered';
  const clean = String(bankName || '').trim();
  if (!clean || clean === 'Pending Bank Addition' || clean === 'Pending Verification' || clean === 'Registered Bank') {
    return 'Bank Not Registered';
  }
  return clean;
}

function maskAccount(num?: string) {
  if (!isRealBankAccount(num)) return 'Not Registered';
  const clean = String(num).trim();
  if (clean.includes('•') || clean.includes('*') || clean.includes('X')) return clean;
  return `•••• •••• ${clean.slice(-4)}`;
}

function isRepurchaseSourceItem(item: any): boolean {
  const rawType = String(item?.sourceType || item?.type || '').toLowerCase();
  return rawType.includes('repurchase') || rawType.includes('retail');
}

function mapSourceItems(items: Array<VaultSourceApiItem | any>): WithdrawalSourceItem[] {
  return (items || []).map((item: any) => {
    const isRepurchase = isRepurchaseSourceItem(item);
    const parsedLevelMatch = String(item?.levelName || item?.description || '').match(
      /\b(?:L|Level\s*)(\d+)\b/i
    );
    const levelNum = Number(item?.level) || (parsedLevelMatch ? Number(parsedLevelMatch[1]) : 1);
    const associateId = item?.associateId || item?.fromAssociate || 'Downline Member';
    const associateName =
      item?.associateName ||
      item?.fromAssociateName ||
      (item?.fromAssociate
        ? `Associate ${item.fromAssociate}`
        : isRepurchase
        ? 'Team Repurchase Order'
        : `L${levelNum} Kit Activation`);

    return {
      id: String(item.id),
      date: item.date || '—',
      sourceType: isRepurchase ? 'Repurchase BV Bonus' : 'Generation Bonus',
      level: levelNum,
      levelName: item.levelName || (levelNum ? `Level ${levelNum}` : 'Direct'),
      associateId,
      associateName,
      description: item.description || (isRepurchase ? 'Repurchase BV Bonus' : 'Generation Payout'),
      calculationNote: item.calculationNote || item.description || 'Weekly Commission',
      amount: Number(item.amount) || 0,
      status: item.status === 'Settled' ? 'Settled' : 'Accrued for Weekly Closing',
    };
  });
}

function buildGenerationBreakdownLabel(sources: WithdrawalSourceItem[]): string {
  const genSources = sources.filter((s) => s.sourceType === 'Generation Bonus');
  if (genSources.length === 0) return 'No team income yet this week';

  const byLevel = new Map<number, { count: number; total: number }>();
  for (const s of genSources) {
    const lvl = s.level || 1;
    const prev = byLevel.get(lvl) || { count: 0, total: 0 };
    byLevel.set(lvl, { count: prev.count + 1, total: prev.total + s.amount });
  }

  return Array.from(byLevel.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([lvl, data]) => `${data.count} L${lvl} (₹${data.total.toLocaleString('en-IN')})`)
    .join(' • ');
}

export default function WalletPage() {
  const router = useRouter();
  const { user, accountStatus, authLoading } = useApp();
  const isInactive = accountStatus !== 'ACTIVE';

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [walletData, setWalletData] = useState<any>(null);
  const [profileData, setProfileData] = useState<any>(null);

  // Main Tab Navigation: Vault 1 (Current Week Collective) vs Vault 2 (Past Weeks Archive)
  const [activeVaultTab, setActiveVaultTab] = useState<'vault1' | 'vault2'>('vault1');

  // Source list filters for Vault 1
  const [sourceFilter, setSourceFilter] = useState<'ALL' | 'GEN' | 'BV'>('ALL');
  const [sourceSearch, setSourceSearch] = useState('');

  // Expandable past week breakdown in Vault 2
  const [expandedVaultId, setExpandedVaultId] = useState<string | null>(null);

  // Claim Now action state for Vault 2
  const [claimingVaultId, setClaimingVaultId] = useState<string | null>(null);
  const [claimFeedback, setClaimFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  // Sunday Midnight Live Countdown
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, mins: 0, secs: 0 });

  // Current Week Timeline
  const [timeline, setTimeline] = useState(() => getCurrentWeekTimeline());
  
  // Current Week Collective Progress Data
  const [currentWeek, setCurrentWeek] = useState<CurrentWeekProgress>(() =>
    getMockCurrentWeekData(isInactive, new Date(), user?.joinedDate)
  );
  
  // Past Weekly Vaults
  const [pastVaults, setPastVaults] = useState<PastWeeklyVaultRecord[]>([]);

  // Update countdown every second
  useEffect(() => {
    const updateTime = () => {
      setCountdown(calculateSundayMidnightCountdown());
      setTimeline(getCurrentWeekTimeline());
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Fetch real server wallet and banking data
  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [walletRes, profileRes] = await Promise.all([
        walletService.getWalletData(),
        api.getProfile(),
      ]);

      const memberJoinedDate = profileRes?.data?.joinedDate || profileData?.joinedDate || user?.joinedDate;
      const baseWeek = getMockCurrentWeekData(isInactive, new Date(), memberJoinedDate);

      if (walletRes.success && walletRes.data) {
        setWalletData(walletRes.data);
        const overview = walletRes.data.walletOverview;
        const recentTxns: any[] = walletRes.data.recentTransactions || [];
        const apiCurrentWeek = walletRes.data.currentWeek;
        const apiPastVaults = walletRes.data.pastVaults;

        // 1. Populate Vault 2 (Past Weekly Vaults Archive)
        const memberKey = String(profileRes?.data?.id || user?.id || 'member');
        if (Array.isArray(apiPastVaults)) {
          const mappedVaults: PastWeeklyVaultRecord[] = apiPastVaults.map((v: Vault2PastWeekApi) => {
            const totalAmt = Number(v.totalWithdrawalAmount) || 0;
            const utr = v.utrNumber || '';
            const effectiveStatus = v.withdrawalStatus || v.status;
            const normalizedStatus = normalizeVault2Status(effectiveStatus, totalAmt, utr);
            const rawDed = Number(v.deductions) || 0;
            const resolvedDeductions =
              rawDed > 0
                ? rawDed
                : normalizedStatus !== 'Carried Forward (Below ₹1,000)' && totalAmt >= MIN_WITHDRAWAL_LIMIT
                  ? Number((totalAmt * 0.05).toFixed(2))
                  : 0;
            const rawNet = Number(v.netCreditedAmount) || 0;
            const hasStaleNet = rawDed === 0 && resolvedDeductions > 0 && rawNet >= totalAmt;
            const resolvedNet =
              rawNet > 0 && !hasStaleNet
                ? rawNet
                : Math.max(0, Number((totalAmt - resolvedDeductions).toFixed(2)));
            return {
              id: v.id,
              weekNumber: v.weekNumber,
              year: v.year,
              dateRange: v.dateRange,
              closedOn: v.closedOn,
              generationCount: Number(v.generationCount) || 0,
              generationAmount: Number(v.generationAmount) || 0,
              bvVolume: Number(v.bvVolume) || 0,
              bvAmount: Number(v.bvAmount) || 0,
              repurchasePacks: Number(v.repurchasePacks) || 0,
              totalWithdrawalAmount: totalAmt,
              carriedForwardAmount:
                Number(v.carriedForwardAmount) ||
                (normalizedStatus === 'Carried Forward (Below ₹1,000)' ? totalAmt : 0),
              deductions: resolvedDeductions,
              netCreditedAmount: resolvedNet,
              status: normalizedStatus,
              withdrawalId: v.withdrawalId,
              rejectionReason: v.rejectionReason,
              bankName: getSafeBankName(
                v.bankName || walletRes.data.bankDetails?.bankName,
                v.maskedAccount || walletRes.data.bankDetails?.account
              ),
              maskedAccount: maskAccount(v.maskedAccount || walletRes.data.bankDetails?.account),
              ifsc: isRealBankAccount(v.maskedAccount || walletRes.data.bankDetails?.account)
                ? (v.ifsc || walletRes.data.bankDetails?.ifsc || '')
                : '',
              utrNumber: utr || (normalizedStatus === 'Carried Forward (Below ₹1,000)' ? '—' : 'Pending UTR'),
              disbursedAt:
                v.disbursedAt ||
                (normalizedStatus === 'Pending Approval'
                  ? 'Pending Admin Approval'
                  : normalizedStatus === 'Ready to Withdraw' || normalizedStatus === 'Ready to Claim'
                  ? 'Awaiting Withdrawal'
                  : v.closedOn),
              sources: mapSourceItems(v.sources || []),
            };
          });
          setPastVaults(mappedVaults);
        } else {
          // Compatibility fallback when backend has not yet added pastVaults[]
          const locallyClaimed = new Set(getLocallyClaimedVaultIds(memberKey));
          const availableBal = Number(overview?.availableWithdrawal ?? 0);
          if (availableBal <= 0 && locallyClaimed.has('VAULT-AVAILABLE-BALANCE')) {
            removeLocallyClaimedVaultId(memberKey, 'VAULT-AVAILABLE-BALANCE');
            locallyClaimed.delete('VAULT-AVAILABLE-BALANCE');
          }

          const fallbackPayoutVaults: PastWeeklyVaultRecord[] = recentTxns
            .filter((t: any) => t.type === 'Withdrawal Payout')
            .map((t: any, idx: number) => {
              const parsedDate = t.date ? new Date(t.date) : new Date();
              const validDate = !isNaN(parsedDate.getTime()) ? parsedDate : new Date();
              const weekNumber = getMemberWeekNumber(validDate, memberJoinedDate);
              const year = validDate.getFullYear();
              const gross = Math.abs(Number(t.amount) || 0);
              const utr = t.utrNumber || t.referenceNo || '';
              const normalizedStatus = normalizeVault2Status(t.status, gross, utr);
              const tds =
                Number(t.deductions) ||
                (normalizedStatus !== 'Carried Forward (Below ₹1,000)' && gross >= MIN_WITHDRAWAL_LIMIT
                  ? Number((gross * 0.05).toFixed(2))
                  : 0);
              const net = Number(t.netAmount ?? (gross - tds)) || 0;
              return {
                id: `VAULT-${t.id}`,
                weekNumber: weekNumber || Math.max(1, baseWeek.weekNumber - (idx + 1)),
                year: year || baseWeek.year,
                dateRange: t.date || '—',
                closedOn: t.closedAt || t.date || '—',
                generationCount: 0,
                generationAmount: 0,
                bvVolume: 0,
                bvAmount: 0,
                repurchasePacks: 0,
                totalWithdrawalAmount: gross,
                deductions: tds,
                netCreditedAmount: net,
                status: normalizedStatus,
                bankName: getSafeBankName(walletRes.data.bankDetails?.bankName, walletRes.data.bankDetails?.account),
                maskedAccount: maskAccount(walletRes.data.bankDetails?.account),
                ifsc: isRealBankAccount(walletRes.data.bankDetails?.account)
                  ? (walletRes.data.bankDetails?.ifsc || '')
                  : '',
                utrNumber: utr || t.id || 'Pending UTR',
                disbursedAt:
                  normalizedStatus === 'Pending Approval' ? 'Pending Admin Approval' : t.date || '—',
                sources: [],
              };
            });

          const fallbackVaults: PastWeeklyVaultRecord[] = [...fallbackPayoutVaults];
          if (availableBal > 0 && !isInactive) {
            const isClaimed = locallyClaimed.has('VAULT-AVAILABLE-BALANCE');
            const status: PastWeeklyVaultStatus =
              availableBal < MIN_WITHDRAWAL_LIMIT
                ? 'Carried Forward (Below ₹1,000)'
                : isClaimed
                ? 'Pending Approval'
                : 'Ready to Withdraw';
            const prevWeekNo = Math.max(1, baseWeek.weekNumber - 1);
            const prevWeekYear = baseWeek.year;
            fallbackVaults.unshift({
              id: 'VAULT-AVAILABLE-BALANCE',
              weekNumber: prevWeekNo,
              year: prevWeekYear,
              dateRange: 'Closed Weekly Wallet Balance',
              closedOn: 'Last Sunday Closing',
              generationCount: 0,
              generationAmount: availableBal,
              bvVolume: 0,
              bvAmount: 0,
              repurchasePacks: 0,
              totalWithdrawalAmount: availableBal,
              carriedForwardAmount: availableBal < MIN_WITHDRAWAL_LIMIT ? availableBal : 0,
              deductions: availableBal >= MIN_WITHDRAWAL_LIMIT ? Number((availableBal * 0.05).toFixed(2)) : 0,
              netCreditedAmount:
                availableBal >= MIN_WITHDRAWAL_LIMIT
                  ? Number((availableBal * 0.95).toFixed(2))
                  : availableBal,
              status,
              bankName: walletRes.data.bankDetails?.bankName || 'Registered Bank',
              maskedAccount: maskAccount(walletRes.data.bankDetails?.account),
              ifsc: walletRes.data.bankDetails?.ifsc || '',
              utrNumber: '—',
              disbursedAt:
                status === 'Carried Forward (Below ₹1,000)'
                  ? 'Carried forward to next week'
                  : status === 'Pending Approval'
                  ? 'Pending Admin Approval'
                  : 'Awaiting Withdrawal',
              sources: [],
            });
          }

          setPastVaults(fallbackVaults);
        }

        // 2. Populate Vault 1 (Current Week Collective Progress)
        if (isInactive) {
          setCurrentWeek(getMockCurrentWeekData(true, new Date(), memberJoinedDate));
        } else if (apiCurrentWeek) {
          const mappedSources = mapSourceItems(apiCurrentWeek.sources || []);
          setCurrentWeek({
            ...baseWeek,
            weekNumber: memberJoinedDate
              ? getMemberWeekNumber(new Date(), memberJoinedDate)
              : apiCurrentWeek.weekNumber || baseWeek.weekNumber,
            year: apiCurrentWeek.year || baseWeek.year,
            startDateFormatted: apiCurrentWeek.startDateFormatted || baseWeek.startDateFormatted,
            endDateFormatted: apiCurrentWeek.endDateFormatted || baseWeek.endDateFormatted,
            dateRangeLabel: apiCurrentWeek.dateRangeLabel || baseWeek.dateRangeLabel,
            generationCount: Number(apiCurrentWeek.generationCount) || 0,
            generationAmount: Number(apiCurrentWeek.generationAmount) || 0,
            generationBreakdownLabel:
              apiCurrentWeek.generationBreakdownLabel &&
              !apiCurrentWeek.generationBreakdownLabel.toLowerCase().includes('no generation commissions')
                ? apiCurrentWeek.generationBreakdownLabel
                : buildGenerationBreakdownLabel(mappedSources),
            bvVolume: Number(apiCurrentWeek.bvVolume) || 0,
            bvAmount: Number(apiCurrentWeek.bvAmount) || 0,
            repurchasePacks: Number(apiCurrentWeek.repurchasePacks) || 0,
            withdrawalAmount: Number(apiCurrentWeek.withdrawalAmount) || 0,
            carriedForwardIn: Number(apiCurrentWeek.carriedForwardIn ?? overview?.carriedForwardBalance) || 0,
            isClosed: Boolean(apiCurrentWeek.isClosed),
            closingTargetIST: apiCurrentWeek.closingTargetIST || baseWeek.closingTargetIST,
            sources: mappedSources,
          });
        } else {
          // Compatibility fallback using open positive transactions + overview
          const positiveTxns = recentTxns.filter((t: any) => Number(t.amount) > 0);
          const openPositiveTxns = positiveTxns.filter(
            (t: any) =>
              !t.settledInVaultId &&
              String(t.status || '').toLowerCase() !== 'settled' &&
              String(t.status || '').toLowerCase() !== 'cleared'
          );
          const settledPositiveTxns = positiveTxns.filter(
            (t: any) =>
              String(t.status || '').toLowerCase() === 'settled' ||
              String(t.status || '').toLowerCase() === 'cleared'
          );
          const mappedSources = mapSourceItems(openPositiveTxns);
          const settledMappedSources = mapSourceItems(settledPositiveTxns);
          const genSources = mappedSources.filter((s) => s.sourceType === 'Generation Bonus');
          const repSources = mappedSources.filter((s) => s.sourceType === 'Repurchase BV Bonus');
          const repurchaseTxns = openPositiveTxns.filter((t: any) => isRepurchaseSourceItem(t));

          // Activation bonuses credit BV separately; only sum repurchase BV/packs here
          const totalBv = repurchaseTxns.reduce((sum, t: any) => sum + (Number(t.bv) || 0), 0);
          const totalPacks = repurchaseTxns.reduce(
            (sum, t: any) => sum + (Number(t.packs) || Math.max(1, Math.round((Number(t.amount) || 0) / 8))),
            0
          );

          const genFromSources = genSources.reduce((s, x) => s + x.amount, 0);
          const bvFromSources = repSources.reduce((s, x) => s + x.amount, 0);
          const hasMappedSources = mappedSources.length > 0;
          const pendingOverview = Number(overview?.pendingPayout ?? 0);
          const totalGenOverview = Number(overview?.generationWallet ?? 0);
          const availableOverview = Number(overview?.availableWithdrawal ?? 0);

          const generationAmount = hasMappedSources
            ? genFromSources
            : pendingOverview > 0
            ? pendingOverview
            : totalGenOverview;
          const bvAmount = hasMappedSources ? bvFromSources : (overview?.repurchaseBVWallet ?? 0);
          const withdrawalAmount = hasMappedSources
            ? generationAmount + bvAmount
            : pendingOverview > 0
            ? pendingOverview + bvAmount
            : availableOverview || generationAmount + bvAmount;

          const effectiveSources = hasMappedSources ? mappedSources : settledMappedSources;
          const effectiveGenCount = hasMappedSources
            ? genSources.length
            : settledMappedSources.filter((s) => s.sourceType === 'Generation Bonus').length;

          setCurrentWeek({
            ...baseWeek,
            generationCount: effectiveGenCount,
            generationAmount,
            generationBreakdownLabel: buildGenerationBreakdownLabel(effectiveSources),
            bvVolume: totalBv,
            bvAmount,
            repurchasePacks: totalPacks,
            withdrawalAmount,
            sources: effectiveSources,
          });
        }
      } else if (!walletRes.success) {
        setCurrentWeek((prev) => ({ ...prev, weekNumber: baseWeek.weekNumber }));
        setError(extractErrorMessage(walletRes, 'Failed to synchronize wallet information'));
      }
      if (profileRes.success && profileRes.data) {
        setProfileData(profileRes.data);
      }
    } catch (err: any) {
      setError(normalizeThrownError(err, 'Failed to synchronize wallet information'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading) {
      fetchData();
    }
  }, [authLoading, accountStatus, user?.id]);

  // Member & Banking Details
  const member = {
    ...user,
    ...profileData,
    bankDetails: walletData?.bankDetails || profileData?.bankDetails || user?.bankDetails || {
      holderName: user?.name || 'Associate',
      bankName: 'Pending Bank Addition',
      account: '',
      ifsc: '',
      upi: '',
    },
  };
  const bank = member?.bankDetails;
  const isBankConfigured = isRealBankAccount(bank?.account);
  const bankVerificationStatus = String((bank as any)?.status || '').toUpperCase();

  // Handle Withdraw button click on a closed Vault 2 week
  const handleClaimVault = async (vault: PastWeeklyVaultRecord) => {
    if (isInactive || claimingVaultId) return;
    if (!isBankConfigured) {
      setClaimFeedback({
        type: 'error',
        message: 'Please add your payout bank account in My Profile before requesting a withdrawal.',
      });
      return;
    }
    if (bankVerificationStatus === 'PENDING') {
      setClaimFeedback({
        type: 'error',
        message: 'Your bank account is still pending verification by Admin before withdrawal.',
      });
      return;
    }
    if (vault.totalWithdrawalAmount < MIN_WITHDRAWAL_LIMIT) {
      setClaimFeedback({
        type: 'error',
        message: `Minimum ₹${MIN_WITHDRAWAL_LIMIT.toLocaleString('en-IN')} is required to withdraw. Amounts below ₹${MIN_WITHDRAWAL_LIMIT.toLocaleString('en-IN')} carry forward to the next week.`,
      });
      return;
    }

    setClaimingVaultId(vault.id);
    setClaimFeedback(null);
    try {
      const res = await walletService.claimWeeklyVault({
        vaultId: vault.id,
        amount: vault.totalWithdrawalAmount,
        weekNumber: vault.weekNumber,
        year: vault.year,
        mode: 'IMPS',
      });

      if (!res.success) {
        setClaimFeedback({
          type: 'error',
          message: extractErrorMessage(res, 'Failed to submit withdrawal request'),
        });
        return;
      }

      const memberKey = String(profileData?.id || user?.id || 'member');
      if (vault.id === 'VAULT-AVAILABLE-BALANCE') {
        addLocallyClaimedVaultId(memberKey, vault.id);
      }

      const tdsAmount = Number((vault.deductions || vault.totalWithdrawalAmount * 0.05).toFixed(2));
      const netAmount = Number((vault.totalWithdrawalAmount - tdsAmount).toFixed(2));

      setPastVaults((prev) =>
        prev.map((item) =>
          item.id === vault.id
            ? {
                ...item,
                status: 'Pending Approval',
                disbursedAt: 'Pending Admin Approval',
                deductions: tdsAmount,
                netCreditedAmount: netAmount,
                rejectionReason: undefined,
              }
            : item
        )
      );

      setWalletData((prev: any) =>
        prev?.walletOverview
          ? {
              ...prev,
              walletOverview: {
                ...prev.walletOverview,
                availableWithdrawal: Math.max(
                  0,
                  Number(prev.walletOverview.availableWithdrawal || 0) - vault.totalWithdrawalAmount
                ),
              },
            }
          : prev
      );

      setClaimFeedback({
        type: 'success',
        message:
          res.message ||
          `Withdrawal request for ₹${vault.totalWithdrawalAmount.toLocaleString('en-IN')} (5% TDS: ₹${tdsAmount.toLocaleString('en-IN')}, Net Payout: ₹${netAmount.toLocaleString('en-IN')}) submitted! Status is now Pending Admin Approval.`,
      });
    } catch (err: any) {
      setClaimFeedback({
        type: 'error',
        message: normalizeThrownError(err, 'Unable to submit withdrawal request'),
      });
    } finally {
      setClaimingVaultId(null);
    }
  };

  // Lifetime withdrawn / credited amount calculation (only completed payouts)
  const totalLifetimeSettled = isInactive
    ? 0
    : pastVaults
        .filter(
          (v) =>
            v.status === 'Credited to Bank Account' ||
            v.status === 'Auto-Credited to Bank Account' ||
            v.status === 'Settled'
        )
        .reduce((acc, v) => acc + v.netCreditedAmount, 0);

  const carriedForwardAmount = isInactive
    ? 0
    : Number(
        currentWeek.carriedForwardIn ??
          walletData?.walletOverview?.carriedForwardBalance ??
          (Number(walletData?.walletOverview?.availableWithdrawal ?? 0) > 0 &&
          Number(walletData?.walletOverview?.availableWithdrawal ?? 0) < MIN_WITHDRAWAL_LIMIT
            ? Number(walletData?.walletOverview?.availableWithdrawal ?? 0)
            : 0)
      );
  const projectedClosingBalance = currentWeek.withdrawalAmount + carriedForwardAmount;
  const minThresholdShortfall = Math.max(0, MIN_WITHDRAWAL_LIMIT - projectedClosingBalance);

  // Purchase debits made using spendable wallet balance (ORDER_PAYMENT / negative non-withdrawal debits)
  const walletOrderDebits = (walletData?.recentTransactions || []).filter(
    (t: any) =>
      t.type === 'ORDER_PAYMENT' ||
      t.type === 'Order Payment' ||
      t.type === 'Wallet Order Debit' ||
      (Number(t.amount) < 0 && t.type !== 'Withdrawal Payout')
  );

  const withdrawalTransactions = (walletData?.recentTransactions || []).filter(
    (t: any) =>
      t.type === 'Withdrawal Payout' || String(t.id || '').startsWith('WDR-')
  );

  // Filtered withdrawal source items for Vault 1
  const filteredSources = currentWeek.sources.filter((item) => {
    const matchesFilter = 
      sourceFilter === 'ALL' ||
      (sourceFilter === 'GEN' && item.sourceType === 'Generation Bonus') ||
      (sourceFilter === 'BV' && item.sourceType === 'Repurchase BV Bonus');
    
    const q = sourceSearch.toLowerCase().trim();
    const matchesSearch = 
      !q ||
      item.associateName.toLowerCase().includes(q) ||
      item.associateId.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      item.levelName.toLowerCase().includes(q) ||
      item.calculationNote.toLowerCase().includes(q);

    return matchesFilter && matchesSearch;
  });

  return (
    <MemberLayout
      title="Weekly Wallet & Payouts"
      subtitle="Weeks close every Sunday at midnight. Withdraw ₹1,000 or more anytime after admin approval — smaller amounts carry forward."
    >
      <div className="space-y-6 sm:space-y-8 animate-fadeIn">
        
        {/* Loading state */}
        {loading && (
          <div className="p-4 rounded-2xl bg-sky-50 border border-sky-200 text-sky-800 text-xs font-bold flex items-center justify-center gap-2 animate-pulse shadow-2xs">
            <RefreshCw className="w-4 h-4 text-[#0c4a6e] animate-spin" />
            <span>Synchronizing weekly accruals and settlement vault...</span>
          </div>
        )}

        {/* Error state */}
        {error && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-center justify-between shadow-2xs">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{error}</span>
            </div>
            <button
              onClick={fetchData}
              className="px-3 py-1 bg-white border border-rose-300 rounded-lg text-rose-900 cursor-pointer text-xs"
            >
              Retry
            </button>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TWO MAIN TABS: VAULT 1 vs VAULT 2 NAVIGATION                              */}
        {/* ========================================================================= */}
        <div className="bg-white p-2 sm:p-2.5 rounded-3xl border border-slate-200/90 shadow-sm flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="grid grid-cols-2 gap-2 p-1.5 bg-slate-100 rounded-2xl w-full sm:w-auto">
            
            {/* Tab 1 Button: Vault 1 (Current Week Collective Progress) */}
            <button
              type="button"
              onClick={() => setActiveVaultTab('vault1')}
              className={`flex items-center justify-center gap-2 px-3 sm:px-5 py-2.5 sm:py-3 rounded-xl font-extrabold text-xs sm:text-sm transition-all cursor-pointer ${
                activeVaultTab === 'vault1'
                  ? 'bg-[#0c4a6e] text-white shadow-md ring-1 ring-[#0c4a6e]'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/70'
              }`}
            >
              <div className={`w-2 h-2 rounded-full ${activeVaultTab === 'vault1' ? 'bg-[#38bdf8] animate-ping' : 'bg-sky-600'}`} />
              <span>This Week</span>
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-bold hidden sm:inline-block ${
                activeVaultTab === 'vault1'
                  ? 'bg-sky-500/30 text-sky-200'
                  : 'bg-slate-200 text-slate-600'
              }`}>
                Live
              </span>
            </button>

            {/* Tab 2 Button: Vault 2 (Past Weekly Vaults) */}
            <button
              type="button"
              onClick={() => setActiveVaultTab('vault2')}
              className={`flex items-center justify-center gap-2 px-3 sm:px-5 py-2.5 sm:py-3 rounded-xl font-extrabold text-xs sm:text-sm transition-all cursor-pointer ${
                activeVaultTab === 'vault2'
                  ? 'bg-[#0c4a6e] text-white shadow-md ring-1 ring-[#0c4a6e]'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/70'
              }`}
            >
              <Archive className="w-3.5 h-3.5" />
              <span>Past Weeks</span>
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-bold hidden sm:inline-block ${
                activeVaultTab === 'vault2'
                  ? 'bg-sky-500/30 text-sky-200'
                  : 'bg-slate-200 text-slate-600'
              }`}>
                {pastVaults.length} Closed
              </span>
            </button>
          </div>

          {/* Quick Tab Helper Status & Manual Sync */}
          <div className="flex items-center justify-between sm:justify-end gap-2 px-3 text-xs text-slate-600 font-medium">
            {activeVaultTab === 'vault1' && (
              <div className="flex items-center gap-1.5 text-xs text-sky-800 font-bold bg-sky-50 px-3 py-1.5 rounded-xl border border-sky-200">
                <Clock className="w-3.5 h-3.5 text-[#0c4a6e]" />
                <span>Closes Sunday 11:59 PM</span>
              </div>
            )}
            <button
              type="button"
              onClick={fetchData}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold text-xs cursor-pointer transition-colors disabled:opacity-60"
              title="Refresh wallet balances and transactions"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* TAB CONTENT: VAULT 1 (CURRENT WEEK'S COLLECTIVE PROGRESS)                 */}
        {/* ========================================================================= */}
        {activeVaultTab === 'vault1' && (
          <div className="space-y-6 sm:space-y-8 animate-fadeIn">
            
            {/* 1. Vault 1 Overview Card */}
            <section className="bg-gradient-to-br from-[#082f49] via-[#0c4a6e] to-[#082f49] rounded-3xl border border-[#0c4a6e]/40 shadow-xl p-5 sm:p-7 space-y-6 text-white relative overflow-hidden">
              
              {/* Subtle background glow */}
              <div className="absolute top-0 right-0 -mr-20 -mt-20 w-72 h-72 rounded-full bg-[#0c4a6e]/10 blur-3xl pointer-events-none" />

              {/* 1.1 Vault Header & Countdown */}
              <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5 pb-5 border-b border-[#0c4a6e]/30 relative z-10">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                      Week {currentWeek.weekNumber} Earnings
                    </h2>
                    <span className="text-xs font-mono font-medium px-2.5 py-1 rounded-lg bg-sky-950/80 border border-sky-500/30 text-sky-200">
                      {currentWeek.dateRangeLabel || timeline.dateRangeLabel}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-sky-100/80">
                    Your earnings for this week. Closes every Sunday at midnight.
                  </p>
                </div>

                {/* Sunday Midnight Live Countdown Clock */}
                <div className="bg-[#082f49]/90 px-4 py-3 rounded-2xl border border-[#0c4a6e]/30 flex flex-col items-start sm:items-end w-full lg:w-auto">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold text-amber-300 uppercase tracking-wider mb-2">
                    <Clock className="w-3.5 h-3.5 text-amber-400" />
                    <span>Week Ends In</span>
                  </div>
                  <div className="grid grid-cols-4 gap-2 text-center w-full sm:w-auto">
                    <div className="bg-black/45 px-2.5 py-1.5 rounded-xl border border-sky-500/25 min-w-[48px]">
                      <span className="text-base font-black text-amber-300 font-mono block leading-none">{countdown.days}</span>
                      <span className="text-[9px] text-sky-300 uppercase font-bold mt-1 block">Days</span>
                    </div>
                    <div className="bg-black/45 px-2.5 py-1.5 rounded-xl border border-sky-500/25 min-w-[48px]">
                      <span className="text-base font-black text-amber-300 font-mono block leading-none">{countdown.hours}</span>
                      <span className="text-[9px] text-sky-300 uppercase font-bold mt-1 block">Hours</span>
                    </div>
                    <div className="bg-black/45 px-2.5 py-1.5 rounded-xl border border-sky-500/25 min-w-[48px]">
                      <span className="text-base font-black text-amber-300 font-mono block leading-none">{countdown.mins}</span>
                      <span className="text-[9px] text-sky-300 uppercase font-bold mt-1 block">Mins</span>
                    </div>
                    <div className="bg-black/45 px-2.5 py-1.5 rounded-xl border border-sky-500/25 min-w-[48px]">
                      <span className="text-base font-black text-amber-300 font-mono block leading-none">{countdown.secs}</span>
                      <span className="text-[9px] text-sky-300 uppercase font-bold mt-1 block">Secs</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* 1.2 Inactive Notice if account is not active */}
              {isInactive && (
                <div className="p-4 rounded-2xl bg-amber-500/15 border border-amber-400/50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 relative z-10">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-300 shrink-0">
                      <Lock className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-black text-amber-200">
                        Activate Your ID to Start Earning
                      </h4>
                      <p className="text-xs text-amber-100/80 mt-0.5">
                        Buy the ₹1,500 Starter Kit to unlock weekly team and repurchase bonuses.
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => router.push('/activation')}
                    className="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs uppercase tracking-wider transition-colors cursor-pointer shadow-md whitespace-nowrap self-start sm:self-center"
                  >
                    Activate ID (₹1,500)
                  </button>
                </div>
              )}

              {/* 1.3 The Three Core Collective Weekly Metrics */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 relative z-10">
                
                {/* Metric 1: Total Generation for this week */}
                <div className="bg-[#082f49]/90 rounded-2xl border border-[#0c4a6e]/40 p-5 space-y-3 shadow-md hover:border-[#0c4a6e] transition-colors flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black uppercase tracking-wider text-sky-300">
                      1. Team Income
                    </span>
                    <div className="w-9 h-9 rounded-xl bg-sky-500/20 text-[#38bdf8] border border-[#38bdf8]/40 flex items-center justify-center">
                      <Layers className="w-4 h-4" />
                    </div>
                  </div>

                  <div>
                    <div className="text-2xl sm:text-3xl font-black text-white font-mono">
                      ₹{currentWeek.generationAmount.toLocaleString('en-IN')}
                    </div>
                    <div className="text-xs font-bold text-sky-200 mt-1 flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>{currentWeek.generationCount} {currentWeek.generationCount === 1 ? 'member' : 'members'} joined this week</span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-sky-500/20 text-[11px] text-sky-200/80">
                    {currentWeek.generationAmount > 0
                      ? '8-Level Generation Bonus • Settled every Sunday'
                      : 'No team income yet this week'}
                  </div>
                </div>

                {/* Metric 2: Repurchase Income Generated Through Repurchase */}
                {(() => {
                  const repurchaseEarned = isInactive
                    ? 0
                    : currentWeek.bvAmount || Number(walletData?.walletOverview?.repurchaseBVWallet ?? 0);
                  const repurchasePacksCount = isInactive
                    ? 0
                    : currentWeek.repurchasePacks ||
                      (repurchaseEarned > 0 ? Math.max(1, Math.round(repurchaseEarned / 8)) : 0);

                  return (
                    <div className="bg-[#082f49]/90 rounded-2xl border border-amber-500/40 p-5 space-y-3 shadow-md hover:border-amber-400 transition-colors flex flex-col justify-between">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black uppercase tracking-wider text-amber-300">
                          2. Repurchase Income
                        </span>
                        <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-400/40 flex items-center justify-center">
                          <ShoppingBag className="w-4 h-4" />
                        </div>
                      </div>

                      <div>
                        <div className="text-2xl sm:text-3xl font-black text-amber-300 font-mono">
                          ₹{repurchaseEarned.toLocaleString('en-IN')}
                        </div>
                        <div className="text-xs font-bold text-amber-200 mt-1 flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                          <span>
                            {repurchasePacksCount} repurchase pack{repurchasePacksCount === 1 ? '' : 's'} this week
                          </span>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-amber-500/20 text-[11px] text-amber-200/80">
                        {repurchaseEarned > 0
                          ? '8% Repurchase Bonus • ₹8 per eligible pack'
                          : 'No repurchase income yet this week'}
                      </div>
                    </div>
                  );
                })()}

                {/* Metric 3: Total Amount for Withdrawal Collected for this week */}
                <div className="bg-gradient-to-br from-[#0c4a6e] to-[#082f49] rounded-2xl border-2 border-[#38bdf8] p-5 space-y-3 shadow-xl relative overflow-hidden flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black uppercase tracking-wider text-[#7dd3fc]">
                      3. This Week&apos;s Total
                    </span>
                    <div className="w-9 h-9 rounded-xl bg-[#38bdf8]/20 text-[#7dd3fc] border border-[#38bdf8]/40 flex items-center justify-center">
                      <Wallet className="w-4 h-4" />
                    </div>
                  </div>

                  <div>
                    <div className="text-3xl sm:text-4xl font-black text-white font-mono tracking-tight">
                      ₹{currentWeek.withdrawalAmount.toLocaleString('en-IN')}
                    </div>
                    <div className="text-xs font-bold mt-1 flex items-center gap-1.5">
                      {minThresholdShortfall > 0 ? (
                        <span className="text-amber-300 flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                          <span>
                            ₹{minThresholdShortfall.toLocaleString('en-IN')} more needed to withdraw (carries forward if under ₹{MIN_WITHDRAWAL_LIMIT.toLocaleString('en-IN')})
                          </span>
                        </span>
                      ) : (
                        <span className="text-emerald-300 flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          <span>₹{MIN_WITHDRAWAL_LIMIT.toLocaleString('en-IN')} minimum met — ready to withdraw after closing</span>
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-sky-400/30 flex items-center justify-between text-[11px] gap-2">
                    <span className="text-sky-200">
                      Wallet Balance: ₹{(isInactive ? 0 : Number(walletData?.walletOverview?.availableWithdrawal ?? 0)).toLocaleString('en-IN')}
                      {carriedForwardAmount > 0 ? ` (incl. ₹${carriedForwardAmount.toLocaleString('en-IN')} carried forward)` : ''}
                    </span>
                    <strong className="text-emerald-300 font-bold shrink-0">Min ₹{MIN_WITHDRAWAL_LIMIT.toLocaleString('en-IN')}</strong>
                  </div>
                </div>

              </div>

            </section>

            {/* ========================================================================= */}
            {/* 1.5 THIS WEEK'S TRANSACTIONS: FIXED-SIZE CARD WITH SCROLLABLE TABLE        */}
            {/* ========================================================================= */}
            <section className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-5 sm:p-8 flex flex-col gap-5 h-auto lg:h-[480px]">
              
              {/* Header with Title and Search/Filters */}
              <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 pb-4 border-b border-slate-100 shrink-0">
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-50 border border-sky-200 text-[#0c4a6e] text-[11px] font-black uppercase tracking-wider mb-2">
                    <FileText className="w-3.5 h-3.5" />
                    <span>This Week&apos;s Transactions</span>
                  </div>
                  <h3 className="text-xl font-black text-slate-900 tracking-tight">
                    Where Your ₹{currentWeek.withdrawalAmount.toLocaleString('en-IN')} Came From
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    See every team joining and repurchase bonus you earned this week.
                  </p>
                </div>

                {/* Search & Filters */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
                  
                  {/* Search Input */}
                  <div className="relative w-full sm:w-60">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Search name, ID, or level..."
                      value={sourceSearch}
                      onChange={(e) => setSourceSearch(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#0c4a6e] bg-slate-50"
                    />
                  </div>

                  {/* Filter Pills */}
                  <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-xl border border-slate-200 text-xs shrink-0">
                    <button
                      type="button"
                      onClick={() => setSourceFilter('ALL')}
                      className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                        sourceFilter === 'ALL'
                          ? 'bg-white text-slate-900 shadow-2xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      All ({currentWeek.sources.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setSourceFilter('GEN')}
                      className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                        sourceFilter === 'GEN'
                          ? 'bg-white text-sky-800 shadow-2xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Team Bonus ({currentWeek.sources.filter(s => s.sourceType === 'Generation Bonus').length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setSourceFilter('BV')}
                      className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                        sourceFilter === 'BV'
                          ? 'bg-white text-amber-800 shadow-2xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Repurchase ({currentWeek.sources.filter(s => s.sourceType === 'Repurchase BV Bonus').length})
                    </button>
                  </div>

                </div>
              </div>

              {/* Scrollable Table / Fixed-Height State Area */}
              {isInactive ? (
                <div className="flex-1 min-h-0 p-6 text-center rounded-2xl bg-amber-50/60 border border-amber-200 flex flex-col items-center justify-center gap-3">
                  <Lock className="w-8 h-8 text-amber-600" />
                  <div className="space-y-1">
                    <h4 className="text-sm font-black text-slate-900">
                      Activate Your ID to See Earnings
                    </h4>
                    <p className="text-xs text-slate-600 max-w-md mx-auto">
                      Buy the ₹1,500 Starter Kit to start earning and view your weekly transactions here.
                    </p>
                  </div>
                </div>
              ) : filteredSources.length === 0 ? (
                <div className="flex-1 min-h-0 p-6 text-center rounded-2xl bg-slate-50 border border-slate-200 flex flex-col items-center justify-center gap-2">
                  <FileText className="w-8 h-8 text-slate-300" />
                  <h4 className="text-sm font-black text-slate-800">
                    {currentWeek.sources.length === 0
                      ? 'No Transactions Yet This Week'
                      : 'No Matching Transactions'}
                  </h4>
                  <p className="text-xs text-slate-500 max-w-md mx-auto">
                    {currentWeek.sources.length === 0
                      ? 'When your team members join or buy packs this week, your earnings will show up here.'
                      : `No transactions found matching "${sourceSearch || sourceFilter}".`}
                  </p>
                </div>
              ) : (
                <div className="h-[320px] shrink-0 sm:shrink sm:h-auto sm:flex-1 sm:min-h-0 overflow-auto rounded-2xl border border-slate-200">
                  {/* Mobile Card List (No Horizontal Scroll) */}
                  <div className="sm:hidden divide-y divide-slate-100 bg-white">
                    {filteredSources.map((item) => {
                      const isGen = item.sourceType === 'Generation Bonus';
                      return (
                        <div key={item.id} className="p-3.5 space-y-2">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${
                                isGen ? 'bg-sky-100 text-sky-800' : 'bg-amber-100 text-amber-800'
                              }`}>
                                {item.associateName.charAt(0)}
                              </div>
                              <div className="min-w-0">
                                <strong className="text-slate-900 block font-bold text-xs truncate">
                                  {item.associateName}
                                </strong>
                                <span className="font-mono text-[10px] text-slate-400">
                                  {item.associateId} • {item.date}
                                </span>
                              </div>
                            </div>
                            <span className="font-black text-emerald-600 text-sm tabular-nums shrink-0">
                              +₹{Number(item.amount ?? 0).toLocaleString('en-IN')}
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] pt-1 border-t border-slate-100">
                            <span className={`font-bold ${isGen ? 'text-sky-700' : 'text-amber-700'}`}>
                              {isGen ? 'Team Bonus' : 'Repurchase Bonus'}
                            </span>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-sky-50 text-sky-700 border border-sky-200">
                              {item.levelName}
                            </span>
                          </div>
                          {item.description && (
                            <p className="text-[11px] text-slate-500 leading-snug">{item.description}</p>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Desktop / Tablet Table */}
                  <table className="hidden sm:table w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-500 border-b border-slate-200 uppercase font-black tracking-wider text-[10px] sticky top-0 z-10">
                      <tr>
                        <th className="py-3 px-4">Date</th>
                        <th className="py-3 px-4">Member</th>
                        <th className="py-3 px-4">Level</th>
                        <th className="py-3 px-4">Reason</th>
                        <th className="py-3 px-4">Rate</th>
                        <th className="py-3 px-4 text-right">Earned</th>
                        <th className="py-3 px-4 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredSources.map((item) => {
                        const isGen = item.sourceType === 'Generation Bonus';
                        return (
                          <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                            {/* Date */}
                            <td className="py-3.5 px-4 font-medium text-slate-600 whitespace-nowrap">
                              {item.date}
                            </td>

                            {/* Member */}
                            <td className="py-3.5 px-4">
                              <div className="flex items-center gap-2.5">
                                <div className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${
                                  isGen ? 'bg-sky-100 text-sky-800' : 'bg-amber-100 text-amber-800'
                                }`}>
                                  {item.associateName.charAt(0)}
                                </div>
                                <div>
                                  <strong className="text-slate-900 block font-bold leading-tight">
                                    {item.associateName}
                                  </strong>
                                  <span className="font-mono text-[10px] text-slate-400">
                                    {item.associateId}
                                  </span>
                                </div>
                              </div>
                            </td>

                            {/* Level Badge */}
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                                item.level === 1
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-300'
                                  : item.level === 2
                                  ? 'bg-sky-50 text-sky-700 border border-sky-300'
                                  : 'bg-cyan-50 text-cyan-800 border border-cyan-300'
                              }`}>
                                {item.levelName}
                              </span>
                            </td>

                            {/* Description & Source Type */}
                            <td className="py-3.5 px-4">
                              <span className={`text-[10px] font-bold block ${
                                isGen ? 'text-sky-700' : 'text-amber-700'
                              }`}>
                                {isGen ? 'Team Bonus' : 'Repurchase Bonus'}
                              </span>
                              <span className="text-slate-700 text-xs font-medium">
                                {item.description}
                              </span>
                            </td>

                            {/* Calculation Note */}
                            <td className="py-3.5 px-4 text-slate-500 font-mono text-[11px] whitespace-nowrap">
                              {item.calculationNote}
                            </td>

                            {/* Amount Earned */}
                            <td className="py-3.5 px-4 text-right font-mono font-black text-sm whitespace-nowrap text-emerald-700">
                              +₹{item.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                            </td>

                            {/* Status */}
                            <td className="py-3.5 px-4 text-right whitespace-nowrap">
                              <span
                                className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                                  item.status === 'Settled'
                                    ? 'text-emerald-800 bg-emerald-50 border-emerald-200'
                                    : 'text-sky-800 bg-sky-50 border-sky-200'
                                }`}
                              >
                                <CheckCircle2
                                  className={`w-3 h-3 ${
                                    item.status === 'Settled' ? 'text-emerald-600' : 'text-[#0c4a6e]'
                                  }`}
                                />
                                <span>{item.status === 'Settled' ? 'Settled' : 'Added'}</span>
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Summary Footer: Reconciling all items to total withdrawal amount */}
              {!isInactive && filteredSources.length > 0 && (
                <div className="p-3.5 sm:p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 sm:gap-3 text-xs">
                  <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-1.5 sm:gap-4 text-slate-600">
                    <div className="flex items-center justify-between sm:justify-start gap-1">
                      <span>Generation Sources:</span>
                      <strong className="font-mono text-slate-900">₹{currentWeek.generationAmount.toLocaleString('en-IN')}</strong>
                    </div>
                    <span className="hidden sm:inline text-slate-300">•</span>
                    <div className="flex items-center justify-between sm:justify-start gap-1">
                      <span>Repurchase BV Sources:</span>
                      <strong className="font-mono text-amber-800">₹{currentWeek.bvAmount.toLocaleString('en-IN')}</strong>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-2 pt-2 sm:pt-0 border-t border-slate-200 sm:border-t-0">
                    <span className="font-bold text-slate-700">This Week&apos;s Total:</span>
                    <strong className="text-base font-black font-mono text-emerald-700">
                      ₹{currentWeek.withdrawalAmount.toLocaleString('en-IN')}
                    </strong>
                  </div>
                </div>
              )}

            </section>

            {/* Wallet Order Debits (Product Purchases Paid via Available Wallet Balance) */}
            {!isInactive && walletOrderDebits.length > 0 && (
              <section className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
                  <div>
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-[11px] font-black uppercase tracking-wider mb-1.5">
                      <Wallet className="w-3.5 h-3.5" />
                      <span>Wallet Spending</span>
                    </div>
                    <h3 className="text-lg font-black text-slate-900 tracking-tight">
                      Orders Paid Using Wallet
                    </h3>
                    <p className="text-xs text-slate-500">
                      Orders you paid for using your available wallet balance.
                    </p>
                  </div>
                  <div className="text-xs font-bold text-rose-700 bg-rose-50 px-3 py-1.5 rounded-xl border border-rose-200 self-start sm:self-auto">
                    {walletOrderDebits.length} Debit{walletOrderDebits.length > 1 ? 's' : ''}
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-500 border-y border-slate-200 uppercase font-black tracking-wider text-[10px]">
                      <tr>
                        <th className="py-3 px-4">Date</th>
                        <th className="py-3 px-4">Entry Type</th>
                        <th className="py-3 px-4">Order Details</th>
                        <th className="py-3 px-4">Reference</th>
                        <th className="py-3 px-4 text-right">Amount Debited</th>
                        <th className="py-3 px-4 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {walletOrderDebits.map((txn: any) => (
                        <tr key={txn.id} className="hover:bg-slate-50/80 transition-colors">
                          <td className="py-3.5 px-4 font-medium text-slate-600 whitespace-nowrap">
                            {txn.date || '—'}
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-rose-50 text-rose-700 border border-rose-200">
                              Wallet Order Debit
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-slate-700 font-medium">
                            {txn.description || 'Product Purchase'}
                          </td>
                          <td className="py-3.5 px-4 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                            {txn.referenceId || txn.referenceNo || txn.id}
                          </td>
                          <td className="py-3.5 px-4 text-right font-mono font-black text-sm whitespace-nowrap text-rose-700">
                            -₹{Math.abs(Number(txn.amount) || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                          </td>
                          <td className="py-3.5 px-4 text-right whitespace-nowrap">
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-full border border-slate-200">
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                              <span>{txn.status || 'Settled'}</span>
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB CONTENT: VAULT 2 (PAST WEEKS ARCHIVE)                                 */}
        {/* ========================================================================= */}
        {activeVaultTab === 'vault2' && (
          <section className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8 space-y-6 animate-fadeIn">
            
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-4">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 border border-slate-200 text-slate-700 text-[11px] font-black uppercase tracking-wider mb-1.5">
                  <Archive className="w-3.5 h-3.5 text-[#0c4a6e]" />
                  <span>Past Weeks</span>
                </div>
                <h3 className="text-xl font-black text-slate-900 tracking-tight">
                  Past Weeks &amp; Withdrawals
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Your past weekly earnings. Tap <strong>Withdraw</strong> on weeks with ₹{MIN_WITHDRAWAL_LIMIT.toLocaleString('en-IN')} or more to request a bank transfer (approved by admin). Smaller amounts carry forward automatically.
                </p>
              </div>

              <div className="flex items-center gap-3 bg-emerald-50/90 px-4 py-2.5 rounded-2xl border border-emerald-200/90 text-emerald-900 self-start sm:self-auto shrink-0 shadow-2xs">
                <div className="w-9 h-9 rounded-xl bg-emerald-100 border border-emerald-200/80 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-4.5 h-4.5 text-emerald-600" />
                </div>
                <div className="text-left">
                  <span className="text-[10px] font-bold tracking-wider text-emerald-700/80 uppercase block leading-none">
                    Total Withdrawn
                  </span>
                  <strong className="text-base sm:text-lg font-black font-mono text-emerald-900 block leading-tight mt-1 whitespace-nowrap">
                    ₹{totalLifetimeSettled.toLocaleString('en-IN')}
                  </strong>
                </div>
              </div>
            </div>

            {/* Payout Bank Readiness Notice */}
            {!isInactive && (!isBankConfigured || bankVerificationStatus === 'PENDING' || bankVerificationStatus === 'REJECTED') && (
              <div
                className={`p-4 rounded-2xl border text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  bankVerificationStatus === 'REJECTED'
                    ? 'bg-rose-50 border-rose-200 text-rose-900'
                    : 'bg-amber-50 border-amber-200 text-amber-900'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
                  <div>
                    <span className="font-bold block">
                      {!isBankConfigured
                        ? 'Bank Account Setup Required for Withdrawals'
                        : bankVerificationStatus === 'REJECTED'
                        ? 'Bank Account Verification Rejected'
                        : 'Bank Account Verification Pending'}
                    </span>
                    <span className="opacity-90">
                      {!isBankConfigured
                        ? 'Add your payout bank account on My Profile once before withdrawing closed weekly earnings.'
                        : bankVerificationStatus === 'REJECTED'
                        ? 'Please submit updated bank details in My Profile for Admin verification.'
                        : 'Your bank account is awaiting Admin verification before withdrawals can be submitted.'}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => router.push('/profile')}
                  className="px-3.5 py-2 rounded-xl bg-white border border-amber-300 hover:bg-amber-100/70 text-amber-900 font-bold text-xs whitespace-nowrap self-start sm:self-auto cursor-pointer transition-colors"
                >
                  {!isBankConfigured ? 'Add Bank Details →' : 'View Bank Details →'}
                </button>
              </div>
            )}

            {/* Claim Action Feedback Banner */}
            {claimFeedback && (
              <div
                className={`p-4 rounded-2xl border text-xs font-bold flex items-center justify-between gap-3 ${
                  claimFeedback.type === 'success'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-rose-50 border-rose-200 text-rose-800'
                }`}
              >
                <div className="flex items-center gap-2">
                  {claimFeedback.type === 'success' ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  )}
                  <span>{claimFeedback.message}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setClaimFeedback(null)}
                  className="text-[11px] font-bold underline cursor-pointer shrink-0"
                >
                  Dismiss
                </button>
              </div>
            )}

            {/* Past Vaults List */}
            {isInactive ? (
              <div className="p-8 sm:p-12 text-center rounded-2xl bg-amber-50/50 border border-amber-200 space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center mx-auto shadow-sm">
                  <Lock className="w-7 h-7" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-base font-black text-slate-900">
                    No Past Weekly Settlements Yet • Activation Required
                  </h4>
                  <p className="text-xs text-slate-600 max-w-lg mx-auto leading-relaxed">
                    Historical vaults will archive your completed weeks once your account is activated with the official ₹1,500 kit.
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
            ) : pastVaults.length === 0 ? (
              <div className="p-8 sm:p-12 text-center rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="w-14 h-14 rounded-2xl bg-white border border-slate-200 text-slate-400 flex items-center justify-center mx-auto shadow-2xs">
                  <Archive className="w-7 h-7" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-base font-black text-slate-900">
                    No Past Weekly Closings Yet
                  </h4>
                  <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
                    Once a weekly Sunday 11:59 PM closing cycle completes, your closed week summary will appear here so you can withdraw amounts of ₹{MIN_WITHDRAWAL_LIMIT.toLocaleString('en-IN')} or more for Admin approval.
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {pastVaults.map((vault) => {
                  const isExpanded = expandedVaultId === vault.id;
                  const isClaimingThis = claimingVaultId === vault.id;
                  const isReadyToWithdraw =
                    vault.status === 'Ready to Withdraw' ||
                    vault.status === 'Ready to Claim' ||
                    (vault.status === 'Rejected' && vault.totalWithdrawalAmount >= MIN_WITHDRAWAL_LIMIT);
                  const isPendingApproval =
                    vault.status === 'Pending Approval' || vault.status === 'Processing Bank Credit';
                  const isApproved = vault.status === 'Approved (Processing Payout)';
                  const isCarriedForward = vault.status === 'Carried Forward (Below ₹1,000)';
                  const vaultTds = isCarriedForward
                    ? 0
                    : vault.deductions > 0
                    ? vault.deductions
                    : Number((vault.totalWithdrawalAmount * 0.05).toFixed(2));
                  const vaultNet = isCarriedForward
                    ? vault.totalWithdrawalAmount
                    : vault.netCreditedAmount > 0 &&
                      !(vaultTds > 0 && vault.netCreditedAmount >= vault.totalWithdrawalAmount)
                    ? vault.netCreditedAmount
                    : Math.max(0, Number((vault.totalWithdrawalAmount - vaultTds).toFixed(2)));
                  const isCredited =
                    vault.status === 'Credited to Bank Account' ||
                    vault.status === 'Auto-Credited to Bank Account' ||
                    vault.status === 'Settled';
                  const isRejectedOrFailed = vault.status === 'Rejected' || vault.status === 'Failed';

                  const displayBadgeLabel =
                    vault.status === 'Ready to Claim'
                      ? 'Ready to Withdraw'
                      : isCredited
                      ? 'Paid'
                      : isApproved
                      ? 'Approved'
                      : vault.status === 'Pending Approval'
                      ? 'Pending Admin Approval'
                      : vault.status;

                  return (
                    <div
                      key={vault.id}
                      className="p-5 sm:p-6 rounded-2xl border border-slate-200/90 bg-slate-50/50 hover:bg-white hover:border-[#0c4a6e]/40 hover:shadow-md transition-all space-y-4"
                    >
                      {/* Vault Header: Week label, Dates, Status */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200/80">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-sky-100/70 text-[#0c4a6e] font-black text-xs flex items-center justify-center border border-sky-300 shrink-0 font-mono">
                            W{vault.weekNumber}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="text-sm font-black text-slate-900">
                                Week {vault.weekNumber} Closed Vault
                              </h4>
                              <span className="text-[11px] font-mono text-slate-500">
                                ({vault.dateRange})
                              </span>
                            </div>
                            <span className="text-[11px] text-slate-500 block mt-0.5">
                              Closed: {vault.closedOn}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 self-start sm:self-auto flex-wrap">
                          <span
                            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black border shadow-2xs ${
                              isRejectedOrFailed
                                ? 'bg-rose-50 text-rose-800 border-rose-300'
                                : isPendingApproval
                                ? 'bg-amber-50 text-amber-800 border-amber-300'
                                : isApproved
                                ? 'bg-sky-50 text-sky-800 border-sky-300'
                                : isCarriedForward
                                ? 'bg-slate-100 text-slate-700 border-slate-300'
                                : isReadyToWithdraw
                                ? 'bg-sky-50 text-sky-800 border-sky-300'
                                : 'bg-emerald-50 text-emerald-800 border-emerald-300'
                            }`}
                          >
                            {isRejectedOrFailed ? (
                              <XCircle className="w-3.5 h-3.5 text-rose-600" />
                            ) : isPendingApproval || isCarriedForward ? (
                              <Clock className={`w-3.5 h-3.5 ${isPendingApproval ? 'text-amber-600' : 'text-slate-500'}`} />
                            ) : isApproved ? (
                              <ShieldCheck className="w-3.5 h-3.5 text-sky-600" />
                            ) : isReadyToWithdraw ? (
                              <Wallet className="w-3.5 h-3.5 text-[#0c4a6e]" />
                            ) : (
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            )}
                            <span>{displayBadgeLabel}</span>
                          </span>

                          {isReadyToWithdraw && (
                            <button
                              type="button"
                              disabled={isClaimingThis || Boolean(claimingVaultId)}
                              onClick={() => handleClaimVault(vault)}
                              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-[#0c4a6e] hover:bg-[#0c4a6e] text-white text-xs font-black tracking-wide shadow-sm cursor-pointer transition-all disabled:opacity-60"
                            >
                              {isClaimingThis ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Send className="w-3.5 h-3.5" />
                              )}
                              <span>
                                {isClaimingThis
                                  ? 'Submitting...'
                                  : vault.status === 'Rejected'
                                  ? 'Re-Submit Withdrawal'
                                  : 'Withdraw'}
                              </span>
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Rejection reason notice if applicable */}
                      {vault.status === 'Rejected' && vault.rejectionReason && (
                        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 font-semibold flex items-center gap-2">
                          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                          <span>Rejected by Admin: {vault.rejectionReason}</span>
                        </div>
                      )}

                      {/* Vault Data: Generation Done, BV Done, Claimable / Withdrawal Amount */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        
                        {/* Past Generation Done */}
                        <div className="p-3.5 rounded-xl bg-white border border-slate-200 space-y-1">
                          <span className="text-[10px] uppercase font-bold text-slate-500 block">
                            Generation Achieved
                          </span>
                          <div className="text-lg font-black text-slate-900 font-mono">
                            ₹{vault.generationAmount.toLocaleString('en-IN')}
                          </div>
                          <span className="text-[11px] text-sky-700 font-medium block">
                            {vault.generationCount} associates joined in 8 levels
                          </span>
                        </div>

                        {/* Past BV Done */}
                        <div className="p-3.5 rounded-xl bg-white border border-slate-200 space-y-1">
                          <span className="text-[10px] uppercase font-bold text-slate-500 block">
                            Repurchase BV Achieved
                          </span>
                          <div className="text-lg font-black text-amber-800 font-mono">
                            ₹{vault.bvAmount.toLocaleString('en-IN')}
                          </div>
                          <span className="text-[11px] text-amber-700 font-medium block">
                            {vault.bvVolume.toLocaleString('en-IN')} BV ({vault.repurchasePacks} packs)
                          </span>
                        </div>

                        {/* Final Weekly Claim / Withdrawal Amount */}
                        <div
                          className={`p-3.5 rounded-xl border space-y-1 ${
                            isCarriedForward
                              ? 'bg-slate-100/80 border-slate-300'
                              : isPendingApproval
                              ? 'bg-amber-50/70 border-amber-300'
                              : isReadyToWithdraw
                              ? 'bg-sky-50/70 border-sky-300'
                              : 'bg-emerald-50/70 border-emerald-300'
                          }`}
                        >
                          <span
                            className={`text-[10px] uppercase font-black block ${
                              isCarriedForward
                                ? 'text-slate-700'
                                : isPendingApproval
                                ? 'text-amber-900'
                                : isReadyToWithdraw
                                ? 'text-sky-900'
                                : 'text-emerald-900'
                            }`}
                          >
                            {isCredited
                              ? 'Withdrawn to Bank'
                              : isCarriedForward
                              ? 'Carried Forward to Next Week'
                              : isPendingApproval
                              ? 'Requested • Pending Admin Approval'
                              : isApproved
                              ? 'Approved for Payout'
                              : 'Withdrawable Week Amount'}
                          </span>
                          <div
                            className={`text-xl font-black font-mono ${
                              isCarriedForward
                                ? 'text-slate-800'
                                : isPendingApproval
                                ? 'text-amber-900'
                                : isReadyToWithdraw
                                ? 'text-sky-900'
                                : 'text-emerald-800'
                            }`}
                          >
                            ₹{(isCredited ? vaultNet : vault.totalWithdrawalAmount).toLocaleString('en-IN')}
                          </div>
                          <span
                            className={`text-[11px] font-bold block ${
                              isCarriedForward
                                ? 'text-slate-600'
                                : isPendingApproval
                                ? 'text-amber-700'
                                : isReadyToWithdraw
                                ? 'text-sky-700'
                                : 'text-emerald-700'
                            }`}
                          >
                            {isCarriedForward
                              ? `Below ₹${MIN_WITHDRAWAL_LIMIT.toLocaleString('en-IN')} minimum limit`
                              : isPendingApproval
                              ? `Waiting for Admin approval • Net Payout: ₹${vaultNet.toLocaleString('en-IN')} (after 5% TDS)`
                              : isApproved
                              ? `Admin approved • Net Payout: ₹${vaultNet.toLocaleString('en-IN')} (after 5% TDS)`
                              : isReadyToWithdraw
                              ? `5% TDS: -₹${vaultTds.toLocaleString('en-IN')} • Net Bank Payout: ₹${vaultNet.toLocaleString('en-IN')}`
                              : `Gross ₹${vault.totalWithdrawalAmount.toLocaleString('en-IN')} • 5% TDS: -₹${vaultTds.toLocaleString('en-IN')}`}
                          </span>
                        </div>

                      </div>

                      {/* Bank Transfer Reference Footer */}
                      <div className="p-3 rounded-xl bg-white border border-slate-200 text-[11px] text-slate-600 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Building2 className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                          {isRealBankAccount(vault.maskedAccount) ? (
                            <span>
                              {isCredited ? 'Credited to ' : 'Destination: '}
                              <strong className="text-slate-900">{vault.bankName}</strong> ({vault.maskedAccount}) • IFSC: <strong className="font-mono text-slate-900">{vault.ifsc || '—'}</strong>
                            </span>
                          ) : (
                            <span className="text-amber-800 font-semibold">
                              Destination: Bank account not added yet
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 flex-wrap">
                          {isCredited ? (
                            <div className="flex items-center gap-2 font-mono text-[10px] text-slate-500 flex-wrap">
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-emerald-50 border border-emerald-200 font-sans font-bold text-emerald-800">
                                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                <span>Paid</span>
                              </span>
                              <span>UTR:</span>
                              <span className="bg-slate-100 px-2 py-0.5 rounded border border-slate-200 font-bold text-slate-800">
                                {vault.utrNumber}
                              </span>
                            </div>
                          ) : isApproved ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-sky-50 border border-sky-200 text-[10px] font-bold text-sky-800">
                              <ShieldCheck className="w-3 h-3 text-sky-600" />
                              <span>Approved • Payout in Progress</span>
                            </span>
                          ) : isPendingApproval ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-amber-50 border border-amber-200 text-[10px] font-bold text-amber-800">
                              <Clock className="w-3 h-3 text-amber-600" />
                              <span>Pending Admin Approval</span>
                            </span>
                          ) : isCarriedForward ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-slate-100 border border-slate-200 text-[10px] font-bold text-slate-600">
                              <span>Carried forward to next week</span>
                            </span>
                          ) : isReadyToWithdraw ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-sky-50 border border-sky-200 text-[10px] font-bold text-sky-800">
                              <span>Eligible for withdrawal</span>
                            </span>
                          ) : null}

                          <button
                            type="button"
                            onClick={() => setExpandedVaultId(isExpanded ? null : vault.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold text-[#0c4a6e] hover:bg-sky-50 border border-sky-200 cursor-pointer transition-colors"
                          >
                            <span>{isExpanded ? 'Hide Sources' : 'View Sources'}</span>
                            {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                          </button>
                        </div>
                      </div>

                      {/* Expandable Historical Source Breakdown */}
                      {isExpanded && (
                        <div className="p-4 rounded-xl bg-white border border-slate-200 space-y-3 animate-fadeIn">
                          <div className="flex items-center justify-between text-xs font-bold text-slate-800 pb-2 border-b border-slate-100">
                            <span>Closed Earnings Source Breakdown for Week {vault.weekNumber}</span>
                            <span className="font-mono text-emerald-700">Week Total: ₹{vault.totalWithdrawalAmount.toLocaleString('en-IN')}</span>
                          </div>
                          <div className="space-y-2 text-xs text-slate-600">
                            <div className="flex justify-between p-2 rounded-lg bg-slate-50">
                              <span>Generation Commissions (8 Levels):</span>
                              <strong className="font-mono text-slate-900">₹{vault.generationAmount.toLocaleString('en-IN')} ({vault.generationCount} associates)</strong>
                            </div>
                            <div className="flex justify-between p-2 rounded-lg bg-slate-50">
                              <span>Repurchase BV Generation Commissions (8% = ₹8/pack):</span>
                              <strong className="font-mono text-amber-800">₹{vault.bvAmount.toLocaleString('en-IN')} ({vault.repurchasePacks} packs)</strong>
                            </div>
                            {!isCarriedForward && (
                              <div className="flex justify-between p-2 rounded-lg bg-rose-50/70 text-rose-800">
                                <span>TDS Deduction (5%):</span>
                                <strong className="font-mono">-₹{vaultTds.toLocaleString('en-IN')}</strong>
                              </div>
                            )}
                            <div className="flex justify-between p-2 rounded-lg bg-emerald-50 text-emerald-950 font-bold">
                              <span>
                                {isCredited
                                  ? 'Net Bank IMPS Disbursement (After 5% TDS):'
                                  : isCarriedForward
                                  ? 'Carried Forward Balance (< ₹1,000 Minimum):'
                                  : 'Net Withdrawable Payout (After 5% TDS):'}
                              </span>
                              <strong className="font-mono text-emerald-800">
                                ₹{(isCarriedForward ? vault.totalWithdrawalAmount : vaultNet).toLocaleString('en-IN')}
                              </strong>
                            </div>
                          </div>

                          {vault.sources && vault.sources.length > 0 ? (
                            <div className="pt-2 border-t border-slate-100 overflow-x-auto">
                              <table className="w-full text-left text-[11px]">
                                <thead className="bg-slate-50 text-slate-500 uppercase font-bold">
                                  <tr>
                                    <th className="py-2 px-3">Date</th>
                                    <th className="py-2 px-3">Associate</th>
                                    <th className="py-2 px-3">Level</th>
                                    <th className="py-2 px-3">Source &amp; Details</th>
                                    <th className="py-2 px-3 text-right">Amount</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                  {vault.sources.map((src) => (
                                    <tr key={src.id}>
                                      <td className="py-2 px-3 text-slate-500 whitespace-nowrap">{src.date}</td>
                                      <td className="py-2 px-3 font-semibold text-slate-800">
                                        {src.associateName} <span className="font-mono text-[10px] text-slate-400">({src.associateId})</span>
                                      </td>
                                      <td className="py-2 px-3 text-sky-700 font-bold whitespace-nowrap">{src.levelName}</td>
                                      <td className="py-2 px-3 text-slate-600">{src.sourceType} — {src.description}</td>
                                      <td className="py-2 px-3 text-right font-mono font-bold text-emerald-700 whitespace-nowrap">
                                        +₹{src.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          ) : (
                            <p className="text-[11px] text-slate-400 italic pt-1">
                              No itemized transaction sources archived for this closing period.
                            </p>
                          )}
                        </div>
                      )}

                    </div>
                  );
                })}
              </div>
            )}

            {/* Withdrawal Transactions Status History */}
            {!isInactive && withdrawalTransactions.length > 0 && (
              <div className="pt-4 border-t border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-black text-slate-900">
                      Withdrawal Transactions &amp; Approval Status
                    </h4>
                    <p className="text-[11px] text-slate-500">
                      Live status of every bank withdrawal request submitted from your wallet.
                    </p>
                  </div>
                  <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-slate-100 border border-slate-200 text-slate-700">
                    {withdrawalTransactions.length} Request{withdrawalTransactions.length > 1 ? 's' : ''}
                  </span>
                </div>

                <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 uppercase font-black tracking-wider text-[10px]">
                      <tr>
                        <th className="py-2.5 px-4">Reference / Date</th>
                        <th className="py-2.5 px-4">Details</th>
                        <th className="py-2.5 px-4 text-right">Gross</th>
                        <th className="py-2.5 px-4 text-right">TDS (5%)</th>
                        <th className="py-2.5 px-4 text-right">Net Payout</th>
                        <th className="py-2.5 px-4 text-center">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {withdrawalTransactions.map((tx: any) => {
                        const gross = Math.abs(Number(tx.amount) || 0);
                        const rawDed = Number(tx.deductions) || 0;
                        const tds = rawDed > 0 ? rawDed : Number((gross * 0.05).toFixed(2));
                        const rawNet = Number(tx.netAmount) || 0;
                        const net =
                          rawNet > 0 && !(rawDed === 0 && tds > 0 && rawNet >= gross)
                            ? rawNet
                            : Math.max(0, Number((gross - tds).toFixed(2)));
                        const rawStatus = String(tx.status || '').trim().toUpperCase();
                        const statusLabel =
                          rawStatus === 'PAID' || rawStatus === 'SETTLED' || rawStatus === 'CREDITED'
                            ? 'Paid'
                            : rawStatus === 'APPROVED'
                            ? 'Approved'
                            : rawStatus === 'REJECTED' || rawStatus === 'FAILED'
                            ? 'Rejected'
                            : rawStatus === 'PROCESSING'
                            ? 'Processing'
                            : 'Pending Approval';
                        const badgeClass =
                          statusLabel === 'Paid'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : statusLabel === 'Approved'
                            ? 'bg-sky-50 text-sky-800 border-sky-200'
                            : statusLabel === 'Rejected'
                            ? 'bg-rose-50 text-rose-700 border-rose-200'
                            : 'bg-amber-50 text-amber-800 border-amber-200';

                        return (
                          <tr key={tx.id} className="hover:bg-slate-50/70">
                            <td className="py-3 px-4 whitespace-nowrap">
                              <span className="font-mono font-bold text-slate-900 block">{tx.id}</span>
                              <span className="text-[10px] text-slate-500">{tx.date}</span>
                            </td>
                            <td className="py-3 px-4 text-slate-700">
                              <span className="font-medium block">{tx.description}</span>
                              {tx.utrNumber && (
                                <span className="text-[10px] font-mono text-emerald-700 block mt-0.5">
                                  UTR: {tx.utrNumber}
                                </span>
                              )}
                              {tx.rejectionReason && (
                                <span className="text-[10px] text-rose-600 block mt-0.5">
                                  Reason: {tx.rejectionReason}
                                </span>
                              )}
                            </td>
                            <td className="py-3 px-4 text-right font-mono font-bold text-slate-800 whitespace-nowrap">
                              ₹{gross.toLocaleString('en-IN')}
                            </td>
                            <td className="py-3 px-4 text-right font-mono text-amber-700 whitespace-nowrap">
                              -₹{tds.toLocaleString('en-IN')}
                            </td>
                            <td className="py-3 px-4 text-right font-mono font-black text-emerald-700 whitespace-nowrap">
                              ₹{net.toLocaleString('en-IN')}
                            </td>
                            <td className="py-3 px-4 text-center whitespace-nowrap">
                              <span
                                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black border ${badgeClass}`}
                              >
                                {statusLabel === 'Paid' ? (
                                  <CheckCircle2 className="w-3 h-3" />
                                ) : statusLabel === 'Approved' ? (
                                  <ShieldCheck className="w-3 h-3" />
                                ) : statusLabel === 'Rejected' ? (
                                  <XCircle className="w-3 h-3" />
                                ) : (
                                  <Clock className="w-3 h-3" />
                                )}
                                <span>{statusLabel}</span>
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

          </section>
        )}

      </div>
    </MemberLayout>
  );
}
