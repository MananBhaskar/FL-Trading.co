import { PayoutRequest } from '../types';
import { getApiBase } from './tourService';
import { adminFetch, getAdminAuthHeaders } from './apiClient';

const getAuthHeaders = (): Record<string, string> => getAdminAuthHeaders(true);

const extractErr = (body: Record<string, unknown> | null, status: number) => {
  if (body) {
    if (Array.isArray(body.message)) return String(body.message[0]);
    if (typeof body.error === 'string' && body.error) return body.error;
    if (typeof body.message === 'string' && body.message) return body.message;
  }
  return `Server responded with status ${status}`;
};

const mapWithdrawalStatus = (raw: unknown): PayoutRequest['status'] => {
  const upper = String(raw || '').toUpperCase();
  if (upper === 'PAID' || upper === 'PROCESSED' || upper === 'COMPLETED') return 'Processed';
  if (upper === 'APPROVED') return 'Approved';
  if (upper === 'REJECTED' || upper === 'FAILED' || upper === 'CANCELLED') return 'Rejected';
  return 'Pending';
};

export const normalizeWithdrawal = (input: Record<string, unknown>): PayoutRequest => {
  const userObj = (input.user || input.member || {}) as Record<string, unknown>;
  const nestedBank = (input.bankDetails || input.bankAccount || userObj.bankDetails || {}) as Record<string, unknown>;
  const bankObj: Record<string, unknown> = {
    ...(typeof userObj.bankDetails === 'object' && userObj.bankDetails ? (userObj.bankDetails as Record<string, unknown>) : {}),
    ...(typeof input.bankAccount === 'object' && input.bankAccount ? (input.bankAccount as Record<string, unknown>) : {}),
    ...(typeof input.bankDetails === 'object' && input.bankDetails ? (input.bankDetails as Record<string, unknown>) : {}),
    ...(nestedBank.account || input.account === undefined ? {} : { account: input.account }),
    ...(nestedBank.accountNumber || input.accountNumber === undefined ? {} : { accountNumber: input.accountNumber }),
    ...(nestedBank.accountNumberMasked || input.accountNumberMasked === undefined ? {} : { accountNumberMasked: input.accountNumberMasked }),
    ...(nestedBank.ifsc || input.ifsc === undefined ? {} : { ifsc: input.ifsc }),
    ...(nestedBank.bankName || input.bankName === undefined ? {} : { bankName: input.bankName }),
    ...(nestedBank.holderName || input.holderName === undefined ? {} : { holderName: input.holderName }),
    ...(nestedBank.accountHolder || input.accountHolder === undefined ? {} : { accountHolder: input.accountHolder }),
    ...(nestedBank.upi || nestedBank.upiId || input.upiId === undefined ? {} : { upiId: input.upiId }),
    ...(nestedBank.upi || input.upi === undefined ? {} : { upi: input.upi }),
  };

  const dbId =
    typeof input.dbId === 'number'
      ? input.dbId
      : typeof input.id === 'number'
        ? input.id
        : input.id !== undefined && /^\d+$/.test(String(input.id))
          ? Number(input.id)
          : undefined;

  const gross = Number(input.amount ?? input.grossAmount ?? 0);
  const rawDeductions = Number(input.tdsDeduction ?? input.tdsAmount ?? input.deductions ?? 0);
  const adminFee = Number(input.adminCharge ?? input.adminFee ?? 0);
  const rawNet = input.netPayable ?? input.netAmount;
  const effectiveTds =
    rawDeductions > 0
      ? rawDeductions
      : gross > 0
        ? Number((gross * 0.05).toFixed(2))
        : 0;
  const hasStaleUndeductedNet =
    rawNet !== undefined &&
    rawDeductions === 0 &&
    gross > 0 &&
    Number(rawNet) >= gross &&
    effectiveTds > 0;
  const net =
    rawNet !== undefined && Number(rawNet) > 0 && !hasStaleUndeductedNet
      ? Number(rawNet)
      : Math.max(0, Number((gross - effectiveTds - adminFee).toFixed(2)));
  const tds = effectiveTds;

  const modeRaw = String(input.withdrawalMode || input.payoutMode || input.mode || (bankObj.upi || bankObj.upiId ? 'UPI' : 'NEFT')).toUpperCase();
  const withdrawalMode: PayoutRequest['withdrawalMode'] =
    modeRaw === 'UPI' ? 'UPI' : modeRaw === 'IMPS' ? 'IMPS' : 'NEFT';

  const rawDate = input.requestDate || input.requestedAt || input.createdAt;
  const formattedDate = rawDate
    ? new Date(String(rawDate)).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      })
    : 'Today';

  const totalPayout =
    input.totalPayout !== undefined
      ? Number(input.totalPayout)
      : gross;
  const balanceLeft =
    input.balanceLeft !== undefined
      ? Number(input.balanceLeft)
      : Math.max(0, totalPayout - gross);
  const tdsCutout =
    input.tdsCutout !== undefined
      ? Number(input.tdsCutout)
      : Number((totalPayout * 0.05).toFixed(2));

  return {
    ...(dbId !== undefined ? { dbId } : {}),
    id: String(input.withdrawalNo || input.referenceId || input.requestId || input.id || `WTH-${dbId || Date.now()}`),
    associateId: String(input.associateId || input.memberCode || input.referralCode || userObj.memberCode || userObj.referralCode || input.userId || ''),
    associateName: String(input.associateName || input.memberName || userObj.fullName || userObj.name || 'Associate'),
    phone: String(input.phone || input.mobile || userObj.mobile || userObj.phone || ''),
    bankDetails: (() => {
      const rawAcc = String(bankObj.account || bankObj.accountNumber || bankObj.accountNumberMasked || bankObj.account_number || '').trim();
      const upperRawAcc = rawAcc.toUpperCase();
      const isLegacyMasked = upperRawAcc === 'MASKED' || upperRawAcc === 'XXXXXXSKED';
      const isMasked = isLegacyMasked || rawAcc.toLowerCase() === 'not registered';
      return {
        account: isMasked ? '' : rawAcc,
        ifsc: isLegacyMasked ? '' : String(bankObj.ifsc || bankObj.ifscCode || '').trim(),
        bankName: isLegacyMasked ? '' : String(bankObj.bankName || bankObj.bank_name || '').trim(),
        holderName: String(bankObj.holderName || bankObj.accountHolderName || bankObj.accountHolder || userObj.fullName || '').trim(),
        ...(bankObj.upi || bankObj.upiId || bankObj.upi_id
          ? { upi: String(bankObj.upi || bankObj.upiId || bankObj.upi_id).trim() }
          : {})
      };
    })(),
    pan: String(input.pan || input.panNumber || userObj.panNumber || ''),
    requestDate: formattedDate === 'Invalid Date' ? String(rawDate || 'Today') : formattedDate,
    amount: gross,
    totalPayout,
    balanceLeft,
    tdsCutout,
    tdsDeduction: tds,
    adminCharge: adminFee,
    netPayable: net,
    withdrawalMode,
    status: mapWithdrawalStatus(input.status),
    ...(input.utrNumber || input.utr ? { utrNumber: String(input.utrNumber || input.utr) } : {}),
    ...(input.paymentMode ? { paymentMode: String(input.paymentMode) } : {}),
    ...(input.razorpayOrderId ? { razorpayOrderId: String(input.razorpayOrderId) } : {}),
    ...(input.razorpayPaymentId ? { razorpayPaymentId: String(input.razorpayPaymentId) } : {}),
    ...(input.processedDate || input.paidAt ? { processedDate: String(input.processedDate || input.paidAt) } : {}),
    ...(input.remarks || input.rejectionReason ? { remarks: String(input.remarks || input.rejectionReason) } : {})
  };
};

export interface WithdrawalsListResponse {
  success: boolean;
  data?: PayoutRequest[];
  error?: string;
}

export interface WithdrawalActionResponse {
  success: boolean;
  message?: string;
  data?: PayoutRequest;
  error?: string;
}

export interface WeeklyClosingPreviewData {
  eligibleCommissionsCount: number;
  eligibleMembersCount: number;
  totalPayoutAmount: string | number;
  breakdown: Array<{
    userId: number;
    memberCode: string;
    fullName: string;
    amount: string | number;
  }>;
}

export interface WeeklyClosingResponse {
  success: boolean;
  message?: string;
  data?: WeeklyClosingPreviewData | Record<string, unknown>;
  error?: string;
}

export interface BackendRankTier {
  id: number;
  name: string;
  level: number;
  teamTarget: number;
  qualifyingRankId?: number | null;
  perEntryAmount: string | number;
  poolAmount: string | number;
}

/**
 * Admin Withdrawals, Weekly Closing & Matrix Ranks Service
 */
export const withdrawalService = {
  async getWithdrawals(): Promise<WithdrawalsListResponse> {
    try {
      const base = getApiBase();
      const res = await adminFetch(`${base}/api/admin/withdrawals`, {
        method: 'GET',
        headers: getAuthHeaders(),
        cache: 'no-store'
      });

      const body = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(extractErr(body, res.status));
      }

      const rawList = Array.isArray(body?.data)
        ? body.data
        : Array.isArray(body?.withdrawals)
          ? body.withdrawals
          : Array.isArray(body)
            ? body
            : [];

      return {
        success: body?.success !== false,
        data: rawList.map((w: Record<string, unknown>) => normalizeWithdrawal(w))
      };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn('[withdrawalService.getWithdrawals] Fetch failed:', msg);
      return { success: false, error: msg || 'Failed to fetch withdrawals' };
    }
  },

  async approveWithdrawal(id: string | number): Promise<WithdrawalActionResponse> {
    try {
      const base = getApiBase();
      const res = await adminFetch(`${base}/api/admin/withdrawals/${encodeURIComponent(String(id))}/approve`, {
        method: 'PATCH',
        headers: getAuthHeaders()
      });

      const body = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(extractErr(body, res.status));
      }

      const raw = body?.data && typeof body.data === 'object' ? body.data : null;
      return {
        success: body?.success !== false,
        message: body?.message || `Withdrawal #${id} approved.`,
        data: raw ? normalizeWithdrawal(raw) : undefined
      };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      return { success: false, error: msg || 'Failed to approve withdrawal' };
    }
  },

  async markWithdrawalPaid(
    id: string | number,
    utrNumber: string,
    remarks?: string,
    meta?: { paymentMode?: string; razorpayOrderId?: string; razorpayPaymentId?: string }
  ): Promise<WithdrawalActionResponse> {
    try {
      const base = getApiBase();
      const res = await adminFetch(`${base}/api/admin/withdrawals/${encodeURIComponent(String(id))}/mark-paid`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          utrNumber,
          utr: utrNumber,
          ...(remarks ? { remarks } : {}),
          ...(meta?.paymentMode ? { paymentMode: meta.paymentMode } : {}),
          ...(meta?.razorpayOrderId ? { razorpayOrderId: meta.razorpayOrderId } : {}),
          ...(meta?.razorpayPaymentId ? { razorpayPaymentId: meta.razorpayPaymentId } : {})
        })
      });

      const body = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(extractErr(body, res.status));
      }

      const raw = body?.data && typeof body.data === 'object' ? body.data : null;
      return {
        success: body?.success !== false,
        message: body?.message || `Withdrawal #${id} marked as paid (UTR: ${utrNumber}).`,
        data: raw ? normalizeWithdrawal(raw) : undefined
      };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      return { success: false, error: msg || 'Failed to mark withdrawal paid' };
    }
  },

  async rejectWithdrawal(id: string | number, reason: string): Promise<WithdrawalActionResponse> {
    try {
      const base = getApiBase();
      const res = await adminFetch(`${base}/api/admin/withdrawals/${encodeURIComponent(String(id))}/reject`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify({ reason, remarks: reason })
      });

      const body = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(extractErr(body, res.status));
      }

      const raw = body?.data && typeof body.data === 'object' ? body.data : null;
      return {
        success: body?.success !== false,
        message: body?.message || `Withdrawal #${id} rejected and refunded to member wallet.`,
        data: raw ? normalizeWithdrawal(raw) : undefined
      };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      return { success: false, error: msg || 'Failed to reject withdrawal' };
    }
  },

  async previewWeeklyClosing(): Promise<{ success: boolean; data?: WeeklyClosingPreviewData; error?: string }> {
    try {
      const base = getApiBase();
      const res = await adminFetch(`${base}/api/admin/weekly-closing/preview`, {
        method: 'GET',
        headers: getAuthHeaders(),
        cache: 'no-store'
      });

      const body = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(extractErr(body, res.status));
      }

      return {
        success: body?.success !== false,
        data: body?.data
      };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      return { success: false, error: msg || 'Failed to preview weekly closing' };
    }
  },

  async runWeeklyClosing(): Promise<WeeklyClosingResponse> {
    try {
      const base = getApiBase();
      const res = await adminFetch(`${base}/api/admin/weekly-closing/run`, {
        method: 'POST',
        headers: getAuthHeaders()
      });

      const body = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(extractErr(body, res.status));
      }

      return {
        success: body?.success !== false,
        message: body?.message || 'Weekly commission closing executed successfully.',
        data: body?.data
      };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      return { success: false, error: msg || 'Failed to execute weekly closing' };
    }
  },

  async getRanks(): Promise<{ success: boolean; data?: BackendRankTier[]; error?: string }> {
    try {
      const base = getApiBase();
      const res = await fetch(`${base}/api/ranks`, {
        method: 'GET',
        headers: getAuthHeaders(),
        cache: 'no-store'
      });

      const body = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(extractErr(body, res.status));
      }

      return {
        success: body?.success !== false,
        data: Array.isArray(body?.data) ? body.data : []
      };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      return { success: false, error: msg || 'Failed to fetch ranks' };
    }
  }
};
