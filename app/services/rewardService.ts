import { FastTrackRewardClaim, PhysicalRewardMilestone } from '../types';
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

const normalizeClaimStatus = (rawStatus?: unknown): FastTrackRewardClaim['status'] => {
  const s = String(rawStatus || '').trim().toUpperCase();
  if (s === 'DELIVERED' || s === 'GIVEN' || s === 'COMPLETED' || s === 'FULFILLED') {
    return 'Delivered';
  }
  if (s === 'DISPATCHED' || s === 'SHIPPED' || s === 'IN_TRANSIT') {
    return 'Dispatched';
  }
  if (s === 'APPROVED') {
    return 'Approved';
  }
  return 'Claimed';
};

const formatDateLabel = (val?: unknown): string | undefined => {
  if (!val) return undefined;
  const str = String(val);
  const d = new Date(str);
  if (Number.isNaN(d.getTime())) return str;
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
};

export const isTourRewardClaim = (claim: Partial<FastTrackRewardClaim>): boolean => {
  const rewardType = String(claim.rewardType || '').trim().toUpperCase();
  if (rewardType === 'LIFETIME_TOUR' || rewardType.includes('TOUR')) return true;
  if (claim.tourDestination || claim.tripDuration) return true;

  const expiry = String(claim.expiryPolicy || '').toLowerCase();
  if (expiry.includes('never expires') || expiry.includes('lifetime') || expiry.includes('zero exp')) {
    return true;
  }

  const cat = String(claim.category || '').toLowerCase();
  const ms = String(claim.milestone || '').toLowerCase();
  const val = String(claim.value || '').toLowerCase();
  const rew = String(claim.reward || '').toLowerCase();

  if (cat.includes('tour') || ms.includes('tour')) return true;
  if (/\b\d+\s*nights?\s*\/\s*\d+\s*days?\b/i.test(val) || val.includes('lifetime')) return true;

  return /kasauli|shimla|manali|\bgoa\b|singapore|malaysia|europe/i.test(rew);
};

const inferTourRankFromDestination = (destination: string): string => {
  const d = destination.toLowerCase();
  if (d.includes('kasauli') || d.includes('shimla')) return 'Ruby';
  if (d.includes('manali')) return 'Platinum';
  if (d.includes('goa')) return 'Diamond';
  if (d.includes('singapore') || d.includes('malaysia')) return 'Crown';
  if (d.includes('europe')) return 'King';
  return 'Ruby';
};

export const mapRewardClaimToTourClaim = (c: FastTrackRewardClaim): import('../types').TourClaim => {
  const statusMap: Record<FastTrackRewardClaim['status'], import('../types').TourClaim['status']> = {
    Claimed: 'CLAIMED',
    Approved: 'APPROVED',
    Dispatched: 'DISPATCHED',
    Delivered: 'APPROVED',
  };
  const destination = c.tourDestination || c.reward;
  return {
    id: c.id,
    claimNo: c.claimId,
    memberCode: c.associateId,
    memberName: c.associateName,
    mobile: c.associatePhone,
    destination,
    duration: c.tripDuration || (c.value && c.value !== '—' ? c.value : 'Lifetime Validity'),
    requiredRank: inferTourRankFromDestination(destination),
    dispatchNotes: c.notes,
    voucherCode: c.courierDetails,
    status: statusMap[c.status] || 'CLAIMED',
    claimedAt: c.dispatchDate,
  };
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const normalizeRewardClaim = (raw: any): FastTrackRewardClaim => {
  const userObj = raw?.user || raw?.member || raw?.associate || {};
  const rewardObj =
    raw?.rewardDetails ||
    raw?.milestoneDetails ||
    (typeof raw?.reward === 'object' && raw?.reward !== null ? raw.reward : {});

  const id = String(raw?.id ?? raw?._id ?? raw?.claimId ?? raw?.claimNo ?? `CLM-${Date.now()}`);
  const rawClaimCode = raw?.claimNo ?? raw?.claimCode ?? raw?.claimId;
  const claimId = rawClaimCode
    ? /^\d+$/.test(String(rawClaimCode).trim())
      ? `REW-${String(rawClaimCode).trim().padStart(4, '0')}`
      : String(rawClaimCode)
    : /^\d+$/.test(id.trim())
    ? `REW-${id.trim().padStart(4, '0')}`
    : undefined;
  const associateId = String(
    raw?.associateId ??
    raw?.memberId ??
    raw?.referralCode ??
    userObj?.referralCode ??
    userObj?.memberId ??
    userObj?.id ??
    raw?.userId ??
    'SSH-MEMBER'
  );
  const associateName = String(
    raw?.associateName ??
    raw?.memberName ??
    raw?.userName ??
    userObj?.name ??
    userObj?.fullName ??
    'Associate'
  );
  const associatePhone = raw?.associatePhone ?? raw?.phone ?? userObj?.phone;
  const rawRewardType = raw?.rewardType ?? rewardObj?.category ?? rewardObj?.rewardType;
  const rewardType = rawRewardType ? String(rawRewardType) : undefined;
  const tourDestination =
    raw?.tourDestination ??
    raw?.destination ??
    rewardObj?.tourDestination ??
    rewardObj?.destination;
  const tripDuration =
    raw?.tripDuration ??
    raw?.duration ??
    rewardObj?.tripDuration ??
    rewardObj?.duration;
  const expiryPolicy =
    raw?.expiryPolicy ??
    raw?.expiry ??
    rewardObj?.expiryPolicy ??
    rewardObj?.expiry;
  const isTourMeta =
    String(rewardType || '').toUpperCase().includes('TOUR') ||
    Boolean(tourDestination) ||
    Boolean(tripDuration) ||
    /never expires|lifetime|zero exp/i.test(String(expiryPolicy || ''));

  const milestone = String(
    raw?.milestone ??
    raw?.month ??
    rewardObj?.month ??
    (isTourMeta ? 'Lifetime Tour' : 'Milestone Reward')
  );
  const rewardStr = typeof raw?.reward === 'string' ? raw.reward : undefined;
  const reward = String(
    rewardStr ??
    tourDestination ??
    raw?.rewardTitle ??
    raw?.rewardName ??
    raw?.title ??
    rewardObj?.reward ??
    rewardObj?.title ??
    rewardObj?.name ??
    raw?.rewardId ??
    'Reward Claim'
  );
  const category = String(
    raw?.category ??
    rewardObj?.category ??
    (isTourMeta ? 'Leadership Tour' : 'Physical Reward')
  );
  const rawVal = raw?.value ?? rewardObj?.value ?? tripDuration ?? '';
  const rawValStr = String(rawVal || '').trim();
  const isNumericVal = /^\d[\d,]*(\.\d+)?$/.test(rawValStr);
  const value = rawValStr
    ? rawValStr.startsWith('₹') || !isNumericVal
      ? rawValStr
      : `₹${rawValStr}`
    : '—';

  const status = normalizeClaimStatus(raw?.status ?? raw?.claimStatus);
  const courierDetails =
    raw?.courierDetails ||
    raw?.dispatchDetails ||
    raw?.remarks ||
    raw?.adminRemarks ||
    undefined;

  return {
    id,
    claimId,
    associateId,
    associateName,
    associatePhone: associatePhone ? String(associatePhone) : undefined,
    milestone,
    reward,
    rewardType,
    tourDestination: tourDestination ? String(tourDestination) : undefined,
    tripDuration: tripDuration ? String(tripDuration) : undefined,
    expiryPolicy: expiryPolicy ? String(expiryPolicy) : undefined,
    category,
    value,
    status,
    rawStatus: raw?.status ? String(raw.status) : undefined,
    dispatchDate: formatDateLabel(raw?.dispatchDate ?? raw?.approvedAt ?? raw?.updatedAt ?? raw?.createdAt),
    claimedAt: formatDateLabel(raw?.claimedAt ?? raw?.createdAt),
    approvedAt: formatDateLabel(raw?.approvedAt),
    courierDetails: courierDetails ? String(courierDetails) : undefined,
    notes: raw?.notes ? String(raw.notes) : undefined,
    image: raw?.image ?? rewardObj?.image,
    secondaryBonus: raw?.secondaryBonus ?? rewardObj?.secondaryBonus,
    teamTarget: raw?.teamTarget ?? rewardObj?.teamTarget
  };
};

export interface RewardsResponse {
  success: boolean;
  data?: {
    rewards: FastTrackRewardClaim[];
    milestones?: PhysicalRewardMilestone[];
    total: number;
  };
  error?: string;
}

export interface RewardClaimsResponse {
  success: boolean;
  claims?: FastTrackRewardClaim[];
  total?: number;
  error?: string;
}

export interface SingleRewardResponse {
  success: boolean;
  message?: string;
  data?: FastTrackRewardClaim | PhysicalRewardMilestone;
  error?: string;
}

export interface DeleteRewardResponse {
  success: boolean;
  message?: string;
  error?: string;
}

/**
 * Physical Milestone Rewards & Claims CRUD Service
 * Backend REST API Endpoints:
 * - GET    /api/member/rewards                  (Fetch physical rewards catalog & milestones)
 * - GET    /api/admin/rewards/claims            (Fetch incoming member "Claim Now" reward claims)
 * - PATCH  /api/admin/rewards/claims/:id/approve (Approve / mark reward claim as given)
 * - POST   /api/admin/rewards                   (Create new milestone physical reward)
 * - PUT    /api/admin/rewards/:id               (Update reward specs or courier dispatch details)
 * - DELETE /api/admin/rewards/:id               (Delete milestone reward from catalog)
 */
export const rewardService = {
  /**
   * 1. GET Rewards Catalog & Claims List
   * Endpoint: /api/member/rewards
   */
  async getRewards(): Promise<RewardsResponse> {
    try {
      const base = getApiBase();
      const res = await fetch(`${base}/api/member/rewards`, {
        method: 'GET',
        headers: getAuthHeaders(),
        cache: 'no-store'
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || `Server responded with status ${res.status}`);
      }
      return await res.json();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn('[rewardService.getRewards] Backend fetch failed, falling back to local data:', msg);
      return {
        success: false,
        error: msg || 'Failed to fetch rewards from backend server'
      };
    }
  },

  /**
   * 1b. GET Incoming Member Reward Claims ("Claim Now" requests)
   * Endpoint: /api/admin/rewards/claims
   */
  async getRewardClaims(): Promise<RewardClaimsResponse> {
    try {
      const base = getApiBase();
      const res = await fetch(`${base}/api/admin/rewards/claims`, {
        method: 'GET',
        headers: getAuthHeaders(),
        cache: 'no-store'
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || data.message || `Server responded with status ${res.status}`);
      }

      const rawList = Array.isArray(data?.data?.claims)
        ? data.data.claims
        : Array.isArray(data?.data?.rewards)
        ? data.data.rewards
        : Array.isArray(data?.claims)
        ? data.claims
        : Array.isArray(data?.data)
        ? data.data
        : Array.isArray(data)
        ? data
        : [];

      const claims = rawList.map(normalizeRewardClaim);
      return {
        success: true,
        claims,
        total: Number(data?.data?.total ?? data?.total ?? claims.length)
      };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn('[rewardService.getRewardClaims] Backend fetch failed:', msg);
      return {
        success: false,
        error: msg || 'Failed to fetch reward claims from backend server'
      };
    }
  },

  /**
   * 1c. PATCH Approve / Mark Reward Claim as Given
   * Endpoint: /api/admin/rewards/claims/:id/approve
   */
  async approveRewardClaim(
    id: string,
    payload?: { status?: string; courierDetails?: string; notes?: string }
  ): Promise<SingleRewardResponse> {
    try {
      const base = getApiBase();
      const res = await fetch(`${base}/api/admin/rewards/claims/${encodeURIComponent(id)}/approve`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload || {})
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || data.message || `Server responded with status ${res.status}`);
      }
      return {
        success: true,
        message: data.message || 'Reward claim approved and marked as given',
        data: data.data ? normalizeRewardClaim(data.data) : undefined
      };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn(`[rewardService.approveRewardClaim] Failed for ID ${id}:`, msg);
      return {
        success: false,
        error: msg || 'Failed to approve reward claim on backend server'
      };
    }
  },

  /**
   * 2. POST Create New Physical Reward Milestone
   * Endpoint: /api/admin/rewards
   */
  async createReward(reward: Partial<PhysicalRewardMilestone & FastTrackRewardClaim>): Promise<SingleRewardResponse> {
    try {
      const base = getApiBase();
      const res = await fetch(`${base}/api/admin/rewards`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(reward)
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || `Server responded with status ${res.status}`);
      }
      return data;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn('[rewardService.createReward] Backend call failed, using local persistence:', msg);
      return {
        success: false,
        error: msg || 'Failed to create reward on backend server'
      };
    }
  },

  /**
   * 3. PUT Update Reward Specifications
   * Endpoint: /api/admin/rewards/:id
   */
  async updateReward(id: string, updates: Partial<PhysicalRewardMilestone & FastTrackRewardClaim>): Promise<SingleRewardResponse> {
    try {
      const base = getApiBase();
      const res = await fetch(`${base}/api/admin/rewards/${encodeURIComponent(id)}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(updates)
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || `Server responded with status ${res.status}`);
      }
      return data;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn(`[rewardService.updateReward] Failed for ID ${id}, using local persistence:`, msg);
      return {
        success: false,
        error: msg || 'Failed to update reward on backend server'
      };
    }
  },

  /**
   * 4. PUT Update Reward Dispatch & Tracking
   * Endpoint: /api/admin/rewards/:id
   */
  async updateDispatch(id: string, courierDetails: string, status: FastTrackRewardClaim['status'] = 'Dispatched'): Promise<SingleRewardResponse> {
    try {
      const base = getApiBase();
      const res = await fetch(`${base}/api/admin/rewards/${encodeURIComponent(id)}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          status,
          courierDetails
        })
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || `Server responded with status ${res.status}`);
      }
      return data;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn(`[rewardService.updateDispatch] Failed for ID ${id}:`, msg);
      return {
        success: false,
        error: msg || 'Failed to update dispatch details on backend'
      };
    }
  },

  /**
   * 5. DELETE Reward Milestone
   * Endpoint: /api/admin/rewards/:id
   */
  async deleteReward(id: string): Promise<DeleteRewardResponse> {
    try {
      const base = getApiBase();
      const res = await fetch(`${base}/api/admin/rewards/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' }
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || `Server responded with status ${res.status}`);
      }
      return data;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn(`[rewardService.deleteReward] Failed for ID ${id}:`, msg);
      return {
        success: false,
        error: msg || 'Failed to delete reward on backend server'
      };
    }
  }
};
