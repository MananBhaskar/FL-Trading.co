import {
  BackendDashboardSummary,
  ProfileAddressSnapshot,
  ProfileChangeRequest,
  ProfileChangeRequestStatus,
  ProfileDataSnapshot
} from '../types';
import { getApiBase } from './tourService';

const getAuthHeaders = (isJson = true): Record<string, string> => {
  const headers: Record<string, string> = {};
  if (isJson) {
    headers['Content-Type'] = 'application/json';
  }
  if (typeof window !== 'undefined') {
    const token =
      localStorage.getItem('ssh_admin_token') ||
      localStorage.getItem('ssh_token') ||
      localStorage.getItem('token');
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }
  return headers;
};

const normalizeAddress = (rawAddr: unknown): ProfileAddressSnapshot => {
  const addr = (rawAddr && typeof rawAddr === 'object' ? rawAddr : {}) as Record<string, unknown>;
  return {
    street: String(addr.street || addr.address || addr.addressLine || ''),
    city: String(addr.city || ''),
    state: String(addr.state || ''),
    pincode: String(addr.pincode || '')
  };
};

const normalizeSnapshot = (rawSnap: unknown): ProfileDataSnapshot => {
  const snap = (rawSnap && typeof rawSnap === 'object' ? rawSnap : {}) as Record<string, unknown>;
  const rawBank = (
    snap.bankDetails && typeof snap.bankDetails === 'object'
      ? snap.bankDetails
      : (snap.account || snap.accountNumber || snap.ifsc || snap.ifscCode)
        ? snap
        : undefined
  ) as Record<string, unknown> | undefined;
  return {
    name: String(snap.name || snap.fullName || ''),
    phone: String(snap.phone || snap.mobile || ''),
    email: String(snap.email || ''),
    ...(snap.avatar ? { avatar: String(snap.avatar) } : {}),
    address: normalizeAddress(snap.address),
    ...(rawBank ? {
      bankDetails: {
        bankName: String(rawBank.bankName || rawBank.bank_name || ''),
        account: String(rawBank.account || rawBank.accountNumber || ''),
        ifsc: String(rawBank.ifsc || rawBank.ifscCode || ''),
        holderName: String(rawBank.holderName || rawBank.accountHolder || ''),
        upi: String(rawBank.upi || rawBank.upiId || '')
      }
    } : {})
  };
};

const normalizeRequestStatus = (rawStatus: unknown): ProfileChangeRequestStatus => {
  const upper = String(rawStatus || '').toUpperCase();
  if (upper === 'APPROVED') return 'APPROVED';
  if (upper === 'REJECTED') return 'REJECTED';
  return 'PENDING_APPROVAL';
};

/**
 * Normalizes a profile change approval request from NestJS / PostgreSQL / Website format.
 */
export const normalizeProfileRequest = (input: Record<string, unknown>): ProfileChangeRequest => {
  const userObj = (input.user || input.member || {}) as Record<string, unknown>;
  const memberCode = String(
    input.memberCode || input.referralCode || input.memberId || userObj.referralCode || ''
  );
  const memberId = memberCode || String(input.userId || userObj.id || '');
  const numericDbId =
    typeof input.dbId === 'number'
      ? input.dbId
      : typeof input.id === 'number'
        ? input.id
        : input.id !== undefined && /^\d+$/.test(String(input.id))
          ? Number(input.id)
          : undefined;

  return {
    ...(numericDbId !== undefined ? { dbId: numericDbId } : {}),
    ...(input.userId !== undefined ? { userId: Number(input.userId) } : userObj.id !== undefined ? { userId: Number(userObj.id) } : {}),
    id: String(input.requestNo || input.requestId || input.id || `REQ-PROF-${numericDbId || Date.now()}`),
    memberId,
    ...(memberCode ? { memberCode } : {}),
    memberName: String(
      input.memberName ||
        userObj.fullName ||
        userObj.name ||
        (input.currentData as Record<string, unknown> | undefined)?.name ||
        'Associate'
    ),
    currentData: normalizeSnapshot(input.currentData || input.current_data),
    requestedChanges: normalizeSnapshot(input.requestedChanges || input.requested_changes),
    reason: String(input.reason || ''),
    status: normalizeRequestStatus(input.status),
    submittedAt: String(input.submittedAt || input.submitted_at || input.createdAt || new Date().toISOString()),
    reviewedAt: (input.reviewedAt ?? input.reviewed_at ?? null) as string | null,
    reviewedBy: (input.reviewedBy ?? input.reviewed_by ?? null) as string | null,
    rejectionReason: (input.rejectionReason ?? input.rejection_reason ?? null) as string | null
  };
};

export interface ProfileRequestsFilterParams {
  status?: string;
  search?: string;
}

export interface ProfileRequestsListResponse {
  success: boolean;
  data?: ProfileChangeRequest[];
  statusCode?: number;
  error?: string;
}

export interface ProcessProfileRequestPayload {
  requestId: string | number;
  action: 'APPROVE' | 'REJECT';
  reason?: string;
  adminId?: string;
}

export interface ProcessProfileRequestResponse {
  success: boolean;
  message?: string;
  data?: ProfileChangeRequest;
  statusCode?: number;
  error?: string;
}

export interface DashboardSummaryResponse {
  success: boolean;
  data?: BackendDashboardSummary;
  error?: string;
}

const RANK_CANONICAL_NAMES = [
  'Registered Associate',
  'Star',
  'Silver',
  'Gold',
  'Ruby',
  'Platinum',
  'Diamond',
  'Crown',
  'King'
];

const normalizeRankDistribution = (rawDist: unknown): Record<string, number> | undefined => {
  if (!rawDist) return undefined;
  const out: Record<string, number> = {};
  const matchCanonical = (key: string): string => {
    const clean = key.replace(/\s*Leader\s*$/i, '').trim().toLowerCase();
    return RANK_CANONICAL_NAMES.find(r => r.toLowerCase() === clean) || key;
  };

  if (Array.isArray(rawDist)) {
    for (const item of rawDist) {
      if (item && typeof item === 'object') {
        const rec = item as Record<string, unknown>;
        const name = String(rec.rank || rec.name || rec.levelName || '');
        if (name) {
          out[matchCanonical(name)] = Number(rec.count ?? rec.total ?? 0) || 0;
        }
      }
    }
    return Object.keys(out).length > 0 ? out : undefined;
  }

  if (typeof rawDist === 'object') {
    for (const [k, v] of Object.entries(rawDist as Record<string, unknown>)) {
      out[matchCanonical(k)] = Number(v ?? 0) || 0;
    }
    return Object.keys(out).length > 0 ? out : undefined;
  }

  return undefined;
};

const normalizeDashboardSummary = (raw: Record<string, unknown>): BackendDashboardSummary => {
  const queues = (raw.pendingActionQueues && typeof raw.pendingActionQueues === 'object'
    ? raw.pendingActionQueues
    : {}) as Record<string, unknown>;
  const pipeline = (raw.ordersPipelineCounts && typeof raw.ordersPipelineCounts === 'object'
    ? raw.ordersPipelineCounts
    : null) as Record<string, unknown> | null;
  const rankDist = normalizeRankDistribution(raw.rankDistribution);

  return {
    activeMembersCount: Number(raw.activeMembersCount ?? 0) || 0,
    totalMembersCount: Number(raw.totalMembersCount ?? 0) || 0,
    totalKitCollections: (raw.totalKitCollections as string | number) ?? 0,
    generationPayoutLiability: (raw.generationPayoutLiability as string | number) ?? 0,
    ...(raw.skyFeeInfrastructureReserve !== undefined
      ? { skyFeeInfrastructureReserve: raw.skyFeeInfrastructureReserve as string | number }
      : {}),
    ...(raw.totalRevenue !== undefined ? { totalRevenue: raw.totalRevenue as string | number } : {}),
    ...(raw.totalOrdersCount !== undefined ? { totalOrdersCount: Number(raw.totalOrdersCount) || 0 } : {}),
    ...(pipeline
      ? {
          ordersPipelineCounts: {
            ...(pipeline.paid !== undefined ? { paid: Number(pipeline.paid) || 0 } : {}),
            ...(pipeline.confirmed !== undefined ? { confirmed: Number(pipeline.confirmed) || 0 } : {}),
            ...(pipeline.shipped !== undefined ? { shipped: Number(pipeline.shipped) || 0 } : {}),
            ...(pipeline.delivered !== undefined ? { delivered: Number(pipeline.delivered) || 0 } : {}),
            ...(pipeline.cancelled !== undefined ? { cancelled: Number(pipeline.cancelled) || 0 } : {})
          }
        }
      : {}),
    ...(raw.totalBV !== undefined ? { totalBV: Number(raw.totalBV) || 0 } : {}),
    ...(raw.pendingWithdrawalAmount !== undefined
      ? { pendingWithdrawalAmount: raw.pendingWithdrawalAmount as string | number }
      : {}),
    ...(raw.qualifiedLeadersCount !== undefined
      ? { qualifiedLeadersCount: Number(raw.qualifiedLeadersCount) || 0 }
      : {}),
    ...(rankDist ? { rankDistribution: rankDist } : {}),
    pendingActionQueues: {
      ...(queues.pendingWithdrawals !== undefined ? { pendingWithdrawals: Number(queues.pendingWithdrawals) || 0 } : {}),
      ...(queues.pendingKyc !== undefined ? { pendingKyc: Number(queues.pendingKyc) || 0 } : {}),
      ...(queues.pendingProfileRequests !== undefined
        ? { pendingProfileRequests: Number(queues.pendingProfileRequests) || 0 }
        : {})
    }
  };
};

/**
 * Admin Profile Edit Approvals & Dashboard Summary Service
 * Backend REST endpoints:
 * - GET  /api/admin/dashboard                (Live operational metrics)
 * - GET  /api/admin/profile-requests         (List user profile edit approval requests)
 * - POST /api/admin/profile-requests/process (Approve or reject profile change request)
 */
export const profileApprovalService = {
  async getDashboardSummary(): Promise<DashboardSummaryResponse> {
    try {
      const base = getApiBase();
      const res = await fetch(`${base}/api/admin/dashboard`, {
        method: 'GET',
        headers: getAuthHeaders(true),
        cache: 'no-store'
      });

      const body = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(body?.error || body?.message || `Server responded with status ${res.status}`);
      }

      const rawData = body?.data && typeof body.data === 'object' ? (body.data as Record<string, unknown>) : null;
      return {
        success: body?.success !== false,
        data: rawData ? normalizeDashboardSummary(rawData) : undefined
      };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      return { success: false, error: msg };
    }
  },

  async getProfileRequests(params?: ProfileRequestsFilterParams): Promise<ProfileRequestsListResponse> {
    try {
      const sp = new URLSearchParams();
      if (params?.status && params.status !== 'ALL') {
        sp.append('status', params.status);
      }
      if (params?.search?.trim()) {
        sp.append('search', params.search.trim());
      }
      const qs = sp.toString();
      const base = getApiBase();
      const res = await fetch(`${base}/api/admin/profile-requests${qs ? `?${qs}` : ''}`, {
        method: 'GET',
        headers: getAuthHeaders(true),
        cache: 'no-store'
      });

      const body = await res.json().catch(() => null);
      if (!res.ok) {
        return {
          success: false,
          statusCode: res.status,
          error: body?.error || body?.message || `Server responded with status ${res.status}`
        };
      }

      const rawList = Array.isArray(body?.data)
        ? body.data
        : Array.isArray(body?.requests)
          ? body.requests
          : Array.isArray(body)
            ? body
            : [];

      return {
        success: body?.success !== false,
        data: rawList.map((r: Record<string, unknown>) => normalizeProfileRequest(r))
      };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn('[profileApprovalService.getProfileRequests] Fetch failed:', msg);
      return {
        success: false,
        error: msg || 'Failed to fetch profile edit approval requests'
      };
    }
  },

  async processProfileRequest(payload: ProcessProfileRequestPayload): Promise<ProcessProfileRequestResponse> {
    try {
      const base = getApiBase();
      const res = await fetch(`${base}/api/admin/profile-requests/process`, {
        method: 'POST',
        headers: getAuthHeaders(true),
        body: JSON.stringify({
          requestId: payload.requestId,
          action: payload.action,
          ...(payload.reason ? { reason: payload.reason } : {}),
          ...(payload.adminId ? { adminId: payload.adminId } : {})
        })
      });

      const body = await res.json().catch(() => null);
      if (!res.ok) {
        return {
          success: false,
          statusCode: res.status,
          error: body?.error || body?.message || `Server responded with status ${res.status}`
        };
      }

      const rawReq = body?.data && typeof body.data === 'object' ? body.data : null;
      return {
        success: body?.success !== false,
        message: body?.message || `Profile edit request ${payload.action.toLowerCase()}d successfully.`,
        data: rawReq ? normalizeProfileRequest(rawReq) : undefined
      };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn('[profileApprovalService.processProfileRequest] Failed:', msg);
      return {
        success: false,
        error: msg || 'Failed to process profile edit request'
      };
    }
  }
};
