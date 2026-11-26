import { FastTrackRewardClaim, PhysicalRewardMilestone } from '../types';

const getApiBase = () => {
  if (typeof window !== 'undefined') {
    return process.env.NEXT_PUBLIC_API_URL || 'http://192.168.1.11:4000';
  }
  return process.env.NEXT_PUBLIC_API_URL || process.env.BACKEND_API_URL || 'http://192.168.1.11:4000';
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
 * - GET    /api/member/rewards       (Fetch physical rewards catalog & claimed items)
 * - POST   /api/admin/rewards        (Create new milestone physical reward)
 * - PUT    /api/admin/rewards/:id    (Update reward specs or courier dispatch details)
 * - DELETE /api/admin/rewards/:id    (Delete milestone reward from catalog)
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
        headers: { 'Content-Type': 'application/json' },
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
   * 2. POST Create New Physical Reward Milestone
   * Endpoint: /api/admin/rewards
   */
  async createReward(reward: Partial<PhysicalRewardMilestone & FastTrackRewardClaim>): Promise<SingleRewardResponse> {
    try {
      const base = getApiBase();
      const res = await fetch(`${base}/api/admin/rewards`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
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
        headers: { 'Content-Type': 'application/json' },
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
        headers: { 'Content-Type': 'application/json' },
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
