import {
  Associate,
  BankDetails,
  KycRecord,
  MemberAccountStatus,
  RankType
} from '../types';
import { getApiBase } from './tourService';
import { adminFetch, getAdminAuthHeaders } from './apiClient';

const getAuthHeaders = (isJson = true): Record<string, string> => getAdminAuthHeaders(isJson);

const VALID_RANKS: RankType[] = [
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

const LEVEL_TO_RANK: Record<number, RankType> = {
  0: 'Registered Associate',
  1: 'Star',
  2: 'Silver',
  3: 'Gold',
  4: 'Ruby',
  5: 'Platinum',
  6: 'Diamond',
  7: 'Crown',
  8: 'King'
};

const normalizeRank = (rawRank: unknown, isActivated: boolean, rawLevel?: unknown): RankType => {
  const levelNum = Number(rawLevel);
  if (rawLevel !== undefined && rawLevel !== null && rawLevel !== '' && !Number.isNaN(levelNum) && LEVEL_TO_RANK[levelNum]) {
    if (!rawRank || String(rawRank).trim().toLowerCase() === 'registered associate') {
      if (levelNum > 0) return LEVEL_TO_RANK[levelNum];
    }
  }

  const str = String(rawRank || '').trim();
  if (/^\d+$/.test(str) && LEVEL_TO_RANK[Number(str)]) {
    return LEVEL_TO_RANK[Number(str)];
  }
  const levelMatch = str.match(/level\s*(\d+)/i);
  if (levelMatch && LEVEL_TO_RANK[Number(levelMatch[1])]) {
    return LEVEL_TO_RANK[Number(levelMatch[1])];
  }
  const matched = VALID_RANKS.find(
    r => r.toLowerCase() === str.toLowerCase() || str.toLowerCase().includes(r.toLowerCase())
  );
  if (matched) return matched;
  return 'Registered Associate';
};

const normalizeKycStatus = (rawKyc: unknown): Associate['kycStatus'] => {
  const lower = String(rawKyc || '').toLowerCase();
  if (lower === 'verified' || lower === 'approved') return 'Verified';
  if (lower === 'rejected') return 'Rejected';
  return 'Pending';
};

const normalizeKycApiStatus = (rawKyc: unknown): KycRecord['status'] => {
  const upper = String(rawKyc || '').toUpperCase();
  if (upper === 'VERIFIED' || upper === 'APPROVED') return 'VERIFIED';
  if (upper === 'REJECTED') return 'REJECTED';
  return 'PENDING';
};

const extractErrorMessage = (payload: Record<string, unknown> | null, status: number): string => {
  if (!payload) return `Server responded with status ${status}`;
  if (typeof payload.error === 'string' && payload.error) return payload.error;
  if (typeof payload.message === 'string' && payload.message) return payload.message;
  return `Server responded with status ${status}`;
};

/**
 * Normalizes a member payload from PostgreSQL / API (or local storage) into the frontend Associate shape.
 */
export const normalizeApiMember = (input: Partial<Associate> & Record<string, unknown>): Associate => {
  const raw = input as Record<string, unknown>;

  const numericDbId =
    typeof raw.dbId === 'number'
      ? raw.dbId
      : typeof raw.id === 'number'
        ? raw.id
        : raw.id !== undefined && /^\d+$/.test(String(raw.id))
          ? Number(raw.id)
          : undefined;

  const referralCode = raw.referralCode
    ? String(raw.referralCode)
    : raw.memberCode
      ? String(raw.memberCode)
      : raw.memberId
        ? String(raw.memberId)
        : raw.id && !/^\d+$/.test(String(raw.id))
          ? String(raw.id)
          : undefined;

  const displayId = referralCode || String(raw.id || '');
  const name = String(raw.name || raw.fullName || 'Associate');

  const rawStatusUpper = String(raw.status || '').toUpperCase();
  const isActivated =
    raw.isActivated !== undefined
      ? Boolean(raw.isActivated)
      : rawStatusUpper === 'ACTIVE';

  const status: MemberAccountStatus | string =
    rawStatusUpper === 'ACTIVE' || rawStatusUpper === 'INACTIVE' || rawStatusUpper === 'SUSPENDED'
      ? rawStatusUpper
      : isActivated
        ? 'ACTIVE'
        : 'INACTIVE';

  const sponsorObj = (raw.sponsor || {}) as Record<string, unknown>;
  const sponsorId =
    raw.sponsorId !== undefined && raw.sponsorId !== null && String(raw.sponsorId).trim() !== ''
      ? String(raw.sponsorId)
      : String(raw.sponsorCode || sponsorObj.referralCode || sponsorObj.id || '');
  const sponsorName = String(
    raw.sponsorName || sponsorObj.fullName || sponsorObj.name || 'FL Trading.co Corporate'
  );

  const rawDate = raw.joinedDate || raw.createdAt;
  let joinedDate = 'Today';
  if (rawDate) {
    const strDate = String(rawDate);
    if (strDate.includes('T') || /^\d{4}-\d{2}-\d{2}/.test(strDate)) {
      const d = new Date(strDate);
      joinedDate = Number.isNaN(d.getTime())
        ? strDate
        : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
    } else {
      joinedDate = strDate;
    }
  }

  const rawKycObj = (raw.kyc || raw.pancardDetails || {}) as Record<string, unknown>;
  const kycId =
    typeof raw.kycId === 'number'
      ? raw.kycId
      : rawKycObj.id !== undefined && !Number.isNaN(Number(rawKycObj.id))
        ? Number(rawKycObj.id)
        : undefined;

  const rawBank = (raw.bankDetails || raw.bankAccount || {}) as Record<string, unknown>;
  const rawAccount = String(rawBank.account || rawBank.accountNumber || rawBank.account_number || '').trim();
  const upperRawAccount = rawAccount.toUpperCase();
  const isLegacyDummyBank = upperRawAccount === 'MASKED' || upperRawAccount === 'XXXXXXSKED';
  const isMaskedPlaceholder = isLegacyDummyBank || rawAccount.toLowerCase() === 'not registered';
  const cleanAccount = isMaskedPlaceholder ? '' : rawAccount;
  const bankDetails: BankDetails = {
    account: cleanAccount,
    ifsc: isLegacyDummyBank ? '' : String(rawBank.ifsc || rawBank.ifscCode || ''),
    bankName: isLegacyDummyBank ? '' : String(rawBank.bankName || rawBank.bank_name || ''),
    holderName: String(rawBank.holderName || rawBank.accountHolderName || rawBank.account_holder || name),
    ...(rawBank.upi || rawBank.upiId || rawBank.upi_id ? { upi: String(rawBank.upi || rawBank.upiId || rawBank.upi_id) } : {})
  };

  const rawAddress = (raw.address || {}) as Record<string, unknown>;
  const resolvedCity = String(raw.city || rawAddress.city || '').trim();
  const resolvedState = String(raw.state || rawAddress.state || '').trim();
  const rawPasswordCandidate =
    raw.password ?? raw.plainPassword ?? raw.visiblePassword ?? raw.userPassword ?? raw.rawPassword;
  const rawPassword =
    typeof rawPasswordCandidate === 'string' &&
      rawPasswordCandidate.trim() !== '' &&
      !/^\$2[aby]\$\d{2}\$/.test(rawPasswordCandidate)
      ? rawPasswordCandidate
      : undefined;

  return {
    ...(numericDbId !== undefined ? { dbId: numericDbId } : {}),
    ...(referralCode ? { referralCode } : {}),
    ...(rawPassword ? { password: rawPassword } : {}),
    id: displayId,
    name,
    email: String(raw.email || ''),
    phone: String(raw.phone || raw.mobile || ''),
    password: String(raw.password || ''),
    gender: String(raw.gender || 'Female'),
    rank: normalizeRank(
      raw.rank ?? raw.currentRank ?? raw.rankName ?? raw.levelName,
      isActivated,
      raw.level ?? raw.currentLevel ?? raw.rankLevel
    ),
    status,
    sponsorId,
    sponsorName,
    directCount: Number(raw.directCount ?? raw.directsCount ?? 0) || 0,
    teamSize: Number(raw.teamSize ?? raw.totalTeam ?? 0) || 0,
    bvPoints: Number(raw.bvPoints ?? raw.totalBv ?? raw.bv ?? 0) || 0,
    joinedDate,
    isActivated,
    ...(kycId !== undefined ? { kycId } : {}),
    kycStatus: normalizeKycStatus(raw.kycStatus ?? rawKycObj.status),
    ...(raw.kycRejectionReason || raw.rejectionReason || rawKycObj.reason
      ? { kycRejectionReason: String(raw.kycRejectionReason || raw.rejectionReason || rawKycObj.reason) }
      : {}),
    pan: String(raw.pan || raw.panNumber || rawKycObj.pan_number || rawKycObj.panNumber || 'PENDING-PAN'),
    bankDetails,
    ...(resolvedCity ? { city: resolvedCity } : {}),
    ...(resolvedState ? { state: resolvedState } : {}),
    ...(raw.activeLegsCount !== undefined ? { activeLegsCount: Number(raw.activeLegsCount) } : {}),
    ...(raw.parentMatrixId !== undefined && raw.parentMatrixId !== null ? { parentMatrixId: Number(raw.parentMatrixId) } : {})
  };
};

/**
 * Normalizes a KYC submission payload from /api/admin/kyc endpoints.
 */
export const normalizeKycRecord = (input: Record<string, unknown>): KycRecord => {
  const userObj = (input.user || input.member || {}) as Record<string, unknown>;
  const memberId = String(
    input.memberCode || input.referralCode || input.memberId || userObj.referralCode || input.userId || ''
  );

  const rawSubmitted = input.submittedAt || input.createdAt;
  let submittedAt: string | undefined;
  if (rawSubmitted) {
    const str = String(rawSubmitted);
    const parsed = new Date(str);
    submittedAt = Number.isNaN(parsed.getTime())
      ? str
      : parsed.toLocaleString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
  }

  return {
    id: input.id !== undefined ? (typeof input.id === 'number' ? input.id : String(input.id)) : memberId,
    ...(input.userId !== undefined ? { userId: Number(input.userId) } : userObj.id !== undefined ? { userId: Number(userObj.id) } : {}),
    ...(memberId ? { memberId } : {}),
    ...(input.memberCode || input.referralCode || userObj.referralCode
      ? { referralCode: String(input.memberCode || input.referralCode || userObj.referralCode) }
      : {}),
    memberName: String(input.memberName || input.fullName || input.name || userObj.fullName || userObj.name || 'Associate'),
    phone: input.phone || input.mobile || userObj.mobile || userObj.phone ? String(input.phone || input.mobile || userObj.mobile || userObj.phone) : undefined,
    email: input.email || userObj.email ? String(input.email || userObj.email) : undefined,
    panNumber: String(input.panMasked || input.panNumber || input.pan || userObj.pan || 'N/A'),
    ...(input.aadhaarLast4 || input.aadharNumber || input.aadhaarNumber
      ? { aadharNumber: String(input.aadhaarLast4 || input.aadharNumber || input.aadhaarNumber) }
      : {}),
    ...(input.documentUrl || input.panDocumentUrl ? { documentUrl: String(input.documentUrl || input.panDocumentUrl) } : {}),
    status: normalizeKycApiStatus(input.status || input.kycStatus),
    rejectionReason: input.rejectionReason !== undefined
      ? (input.rejectionReason as string | null)
      : input.reason !== undefined
        ? (input.reason as string | null)
        : null,
    ...(submittedAt ? { submittedAt } : {}),
    ...(input.reviewedAt !== undefined || input.verifiedAt !== undefined
      ? { reviewedAt: (input.reviewedAt ?? input.verifiedAt) as string | null }
      : {})
  };
};

export interface MembersFilterParams {
  search?: string;
  status?: string;
  kyc?: string;
}

export interface CreateMemberPayload {
  fullName?: string;
  name?: string;
  mobile?: string;
  phone?: string;
  email?: string;
  password?: string;
  sponsorCode?: string;
  city?: string;
  state?: string;
  gender?: string;
  rank?: string;
  status?: MemberAccountStatus | string;
  isActivated?: boolean;
  pan?: string;
  bankDetails?: Partial<BankDetails>;
}

export interface UpdateMemberPayload {
  name?: string;
  phone?: string;
  email?: string;
  password?: string;
  city?: string;
  state?: string;
  gender?: string;
  rank?: string;
  bvPoints?: number;
  status?: MemberAccountStatus | string;
  isActivated?: boolean;
  pan?: string;
  kycStatus?: 'PENDING' | 'VERIFIED' | 'REJECTED' | string;
  bankDetails?: Partial<BankDetails>;
}

export interface MembersListResponse {
  success: boolean;
  data?: Associate[];
  error?: string;
}

export interface SingleMemberResponse {
  success: boolean;
  message?: string;
  data?: Associate;
  error?: string;
}

export interface DeleteMemberResponse {
  success: boolean;
  message?: string;
  error?: string;
}

export interface KycListResponse {
  success: boolean;
  data?: KycRecord[];
  error?: string;
}

export interface KycActionResponse {
  success: boolean;
  message?: string;
  data?: KycRecord;
  error?: string;
}

/**
 * Admin Users & Members CRUD Service
 * Backend endpoints:
 * - GET    /api/admin/members
 * - GET    /api/admin/members/:id
 * - POST   /api/admin/members
 * - PUT    /api/admin/members/:id
 * - PUT    /api/admin/members/:id/status
 * - DELETE /api/admin/members/:id
 */
export const memberService = {
  async getMembers(params?: MembersFilterParams): Promise<MembersListResponse> {
    try {
      const sp = new URLSearchParams();
      if (params?.search?.trim()) sp.append('search', params.search.trim());
      if (params?.status && params.status !== 'all' && params.status !== 'ALL') {
        sp.append('status', params.status);
      }
      if (params?.kyc && params.kyc !== 'all' && params.kyc !== 'ALL') {
        sp.append('kyc', params.kyc);
      }

      const qs = sp.toString();
      const base = getApiBase();
      const res = await adminFetch(`${base}/api/admin/members${qs ? `?${qs}` : ''}`, {
        method: 'GET',
        headers: getAuthHeaders(true),
        cache: 'no-store'
      });

      const body = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(extractErrorMessage(body, res.status));
      }

      const rawList = Array.isArray(body?.data)
        ? body.data
        : Array.isArray(body?.data?.members)
          ? body.data.members
          : Array.isArray(body?.data?.users)
            ? body.data.users
            : Array.isArray(body)
              ? body
              : [];

      return {
        success: body?.success !== false,
        data: rawList.map((m: Record<string, unknown>) => normalizeApiMember(m))
      };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn('[memberService.getMembers] Backend fetch failed:', msg);
      return {
        success: false,
        error: msg || 'Failed to fetch members from backend server'
      };
    }
  },

  async getMemberById(idOrCode: string | number): Promise<SingleMemberResponse> {
    try {
      const base = getApiBase();
      const res = await adminFetch(`${base}/api/admin/members/${encodeURIComponent(String(idOrCode))}`, {
        method: 'GET',
        headers: getAuthHeaders(true),
        cache: 'no-store'
      });

      const body = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(extractErrorMessage(body, res.status));
      }

      const rawMember = body?.data && !Array.isArray(body.data) ? body.data : body;
      if (!rawMember || typeof rawMember !== 'object') {
        throw new Error('Invalid member payload received from backend');
      }

      return {
        success: body?.success !== false,
        message: body?.message,
        data: normalizeApiMember(rawMember)
      };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn(`[memberService.getMemberById] Failed for ${idOrCode}:`, msg);
      return {
        success: false,
        error: msg || `Failed to fetch member ${idOrCode}`
      };
    }
  },

  async createMember(payload: CreateMemberPayload): Promise<SingleMemberResponse> {
    try {
      const base = getApiBase();
      const requestBody: Record<string, unknown> = {
        fullName: payload.fullName || payload.name || '',
        mobile: payload.mobile || payload.phone || '',
        ...(payload.email ? { email: payload.email } : {}),
        ...(payload.password ? { password: payload.password } : {}),
        ...(payload.sponsorCode ? { sponsorCode: payload.sponsorCode } : {}),
        ...(payload.city ? { city: payload.city } : {}),
        ...(payload.state ? { state: payload.state } : {}),
        ...(payload.gender ? { gender: payload.gender } : {}),
        ...(payload.rank ? { rank: payload.rank } : {}),
        ...(payload.status ? { status: payload.status } : {}),
        ...(payload.isActivated !== undefined ? { isActivated: payload.isActivated } : {}),
        ...(payload.pan ? { pan: payload.pan } : {}),
        ...(payload.bankDetails && (payload.bankDetails.account || payload.bankDetails.ifsc || payload.bankDetails.upi)
          ? { bankDetails: payload.bankDetails }
          : {})
      };

      const res = await adminFetch(`${base}/api/admin/members`, {
        method: 'POST',
        headers: getAuthHeaders(true),
        body: JSON.stringify(requestBody)
      });

      const body = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(extractErrorMessage(body, res.status));
      }

      const rawMember = body?.data && typeof body.data === 'object' ? body.data : null;
      return {
        success: body?.success !== false,
        message: body?.message || 'Member registered successfully',
        data: rawMember ? normalizeApiMember(rawMember) : undefined
      };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn('[memberService.createMember] Failed:', msg);
      return {
        success: false,
        error: msg || 'Failed to register member on backend server'
      };
    }
  },

  async updateMember(idOrCode: string | number, payload: UpdateMemberPayload): Promise<SingleMemberResponse> {
    try {
      const base = getApiBase();
      const requestBody: Record<string, unknown> = {};
      if (payload.name !== undefined) requestBody.name = payload.name;
      if (payload.phone !== undefined) requestBody.phone = payload.phone;
      if (payload.email !== undefined) requestBody.email = payload.email;
      if (payload.password !== undefined && payload.password !== '') requestBody.password = payload.password;
      if (payload.city !== undefined) requestBody.city = payload.city;
      if (payload.state !== undefined) requestBody.state = payload.state;
      if (payload.gender !== undefined) requestBody.gender = payload.gender;
      if (payload.rank !== undefined) requestBody.rank = payload.rank;
      if (payload.bvPoints !== undefined) requestBody.bvPoints = Number(payload.bvPoints);
      if (payload.status !== undefined) requestBody.status = payload.status;
      if (payload.isActivated !== undefined) requestBody.isActivated = payload.isActivated;
      if (payload.pan !== undefined) requestBody.pan = payload.pan;
      if (payload.kycStatus !== undefined) requestBody.kycStatus = payload.kycStatus;
      if (payload.bankDetails !== undefined) {
        const b = payload.bankDetails;
        const rawAcc = String(b.account || '').trim();
        const safeAcc = rawAcc.toUpperCase() === 'MASKED' || rawAcc.toLowerCase() === 'not registered' ? '' : rawAcc;
        const safeIfsc = String(b.ifsc || '').trim().toUpperCase();
        const safeBankName = String(b.bankName || '').trim();
        const safeUpi = String(b.upi || '').trim();
        if (safeAcc || safeIfsc || safeBankName || safeUpi) {
          requestBody.bankDetails = {
            ...(safeBankName ? { bankName: safeBankName } : {}),
            ...(safeAcc ? { account: safeAcc } : {}),
            ...(safeIfsc ? { ifsc: safeIfsc } : {}),
            ...(b.holderName ? { holderName: String(b.holderName).trim() } : {}),
            ...(safeUpi ? { upi: safeUpi } : {})
          };
        }
      }

      const res = await adminFetch(`${base}/api/admin/members/${encodeURIComponent(String(idOrCode))}`, {
        method: 'PUT',
        headers: getAuthHeaders(true),
        body: JSON.stringify(requestBody)
      });

      const body = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(extractErrorMessage(body, res.status));
      }

      const rawMember = body?.data && typeof body.data === 'object' ? body.data : null;
      return {
        success: body?.success !== false,
        message: body?.message || 'Member updated successfully',
        data: rawMember ? normalizeApiMember(rawMember) : undefined
      };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn(`[memberService.updateMember] Failed for ${idOrCode}:`, msg);
      return {
        success: false,
        error: msg || 'Failed to update member on backend server'
      };
    }
  },

  async updateMemberStatus(
    idOrCode: string | number,
    payload: { status?: MemberAccountStatus; isActivated?: boolean }
  ): Promise<SingleMemberResponse> {
    try {
      const base = getApiBase();
      const res = await adminFetch(`${base}/api/admin/members/${encodeURIComponent(String(idOrCode))}/status`, {
        method: 'PUT',
        headers: getAuthHeaders(true),
        body: JSON.stringify(payload)
      });

      const body = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(extractErrorMessage(body, res.status));
      }

      const rawMember = body?.data && typeof body.data === 'object' ? body.data : null;
      return {
        success: body?.success !== false,
        message: body?.message || 'Member status updated successfully',
        data: rawMember ? normalizeApiMember(rawMember) : undefined
      };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn(`[memberService.updateMemberStatus] Failed for ${idOrCode}:`, msg);
      return {
        success: false,
        error: msg || 'Failed to update member status'
      };
    }
  },

  async deleteMember(idOrCode: string | number): Promise<DeleteMemberResponse> {
    try {
      const base = getApiBase();
      const res = await adminFetch(`${base}/api/admin/members/${encodeURIComponent(String(idOrCode))}`, {
        method: 'DELETE',
        headers: getAuthHeaders(true)
      });

      const body = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(extractErrorMessage(body, res.status));
      }

      return {
        success: body?.success !== false,
        message: body?.message || 'Member deleted successfully'
      };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn(`[memberService.deleteMember] Failed for ${idOrCode}:`, msg);
      return {
        success: false,
        error: msg || 'Failed to delete member'
      };
    }
  },

  async adjustMemberBv(
    idOrCode: string | number,
    delta: number,
    reason?: string
  ): Promise<{ success: boolean; bvPoints?: number; message?: string; statusCode?: number; error?: string }> {
    try {
      const base = getApiBase();
      const res = await adminFetch(`${base}/api/admin/members/${encodeURIComponent(String(idOrCode))}/bv-adjust`, {
        method: 'POST',
        headers: getAuthHeaders(true),
        body: JSON.stringify({
          delta: Number(delta),
          ...(reason ? { reason } : {})
        })
      });

      const body = await res.json().catch(() => null);
      if (!res.ok) {
        return {
          success: false,
          statusCode: res.status,
          error: extractErrorMessage(body, res.status)
        };
      }

      return {
        success: body?.success !== false,
        bvPoints: body?.data?.bvPoints !== undefined ? Number(body.data.bvPoints) : undefined,
        message: body?.message || 'BV points adjusted successfully'
      };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      return {
        success: false,
        error: msg || 'Failed to adjust member BV'
      };
    }
  },

  async getMemberGenealogy(id: string | number): Promise<{
    success: boolean;
    data?: Record<string, unknown>;
    error?: string;
  }> {
    try {
      const base = getApiBase();
      const res = await adminFetch(`${base}/api/admin/genealogy/${encodeURIComponent(String(id))}`, {
        method: 'GET',
        headers: getAuthHeaders(false)
      });
      const body = await res.json().catch(() => null);
      if (!res.ok || !body?.data) {
        return {
          success: false,
          error: extractErrorMessage(body, res.status)
        };
      }
      return {
        success: body?.success !== false,
        data: body.data as Record<string, unknown>
      };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      return {
        success: false,
        error: msg || 'Failed to fetch member genealogy'
      };
    }
  }
};

/**
 * Admin KYC Verification Service
 * Backend endpoints:
 * - GET   /api/admin/kyc (?status=PENDING|VERIFIED|REJECTED)
 * - GET   /api/admin/kyc/pending
 * - PATCH /api/admin/kyc/:id/approve
 * - PATCH /api/admin/kyc/:id/reject
 */
export const kycService = {
  async getKycList(status?: 'PENDING' | 'VERIFIED' | 'REJECTED' | 'ALL'): Promise<KycListResponse> {
    try {
      const sp = new URLSearchParams();
      if (status && status !== 'ALL') {
        sp.append('status', status);
      }
      const qs = sp.toString();
      const base = getApiBase();
      const res = await adminFetch(`${base}/api/admin/kyc${qs ? `?${qs}` : ''}`, {
        method: 'GET',
        headers: getAuthHeaders(true),
        cache: 'no-store'
      });

      const body = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(extractErrorMessage(body, res.status));
      }

      const rawList = Array.isArray(body?.data)
        ? body.data
        : Array.isArray(body?.data?.kyc)
          ? body.data.kyc
          : Array.isArray(body)
            ? body
            : [];

      return {
        success: body?.success !== false,
        data: rawList.map((item: Record<string, unknown>) => normalizeKycRecord(item))
      };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn('[kycService.getKycList] Backend fetch failed:', msg);
      return {
        success: false,
        error: msg || 'Failed to fetch KYC records'
      };
    }
  },

  async getPendingKyc(): Promise<KycListResponse> {
    try {
      const base = getApiBase();
      const res = await adminFetch(`${base}/api/admin/kyc/pending`, {
        method: 'GET',
        headers: getAuthHeaders(true),
        cache: 'no-store'
      });

      const body = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(extractErrorMessage(body, res.status));
      }

      const rawList = Array.isArray(body?.data)
        ? body.data
        : Array.isArray(body?.data?.kyc)
          ? body.data.kyc
          : Array.isArray(body)
            ? body
            : [];

      return {
        success: body?.success !== false,
        data: rawList.map((item: Record<string, unknown>) => normalizeKycRecord(item))
      };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn('[kycService.getPendingKyc] Backend fetch failed:', msg);
      return {
        success: false,
        error: msg || 'Failed to fetch pending KYC records'
      };
    }
  },

  async approveKyc(kycId: string | number): Promise<KycActionResponse> {
    try {
      const base = getApiBase();
      const res = await adminFetch(`${base}/api/admin/kyc/${encodeURIComponent(String(kycId))}/approve`, {
        method: 'PATCH',
        headers: getAuthHeaders(true)
      });

      const body = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(extractErrorMessage(body, res.status));
      }

      const rawKyc = body?.data && typeof body.data === 'object' ? body.data : null;
      return {
        success: body?.success !== false,
        message: body?.message || 'KYC approved successfully',
        data: rawKyc ? normalizeKycRecord(rawKyc) : undefined
      };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn(`[kycService.approveKyc] Failed for ${kycId}:`, msg);
      return {
        success: false,
        error: msg || 'Failed to approve KYC'
      };
    }
  },

  async rejectKyc(kycId: string | number, reason?: string): Promise<KycActionResponse> {
    try {
      const base = getApiBase();
      const res = await adminFetch(`${base}/api/admin/kyc/${encodeURIComponent(String(kycId))}/reject`, {
        method: 'PATCH',
        headers: getAuthHeaders(true),
        body: JSON.stringify(reason ? { reason } : {})
      });

      const body = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(extractErrorMessage(body, res.status));
      }

      const rawKyc = body?.data && typeof body.data === 'object' ? body.data : null;
      return {
        success: body?.success !== false,
        message: body?.message || 'KYC rejected',
        data: rawKyc ? normalizeKycRecord(rawKyc) : undefined
      };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn(`[kycService.rejectKyc] Failed for ${kycId}:`, msg);
      return {
        success: false,
        error: msg || 'Failed to reject KYC'
      };
    }
  }
};
