import { TourQualification, TourPackage, TourClaim } from '../types';

export const getApiBase = () => {
  const isLocal = typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
  const defaultUrl = isLocal ? 'http://localhost:4000' : 'https://skyfee-backend-keshav.onrender.com';
  return (process.env.NEXT_PUBLIC_API_URL || process.env.BACKEND_API_URL || defaultUrl).replace(/\/$/, '');
};

/**
 * Resolves relative backend upload paths (e.g. /uploads/tours/...) against the backend base URL.
 */
export const resolveTourImageUrl = (img?: string): string => {
  if (!img) return '';
  if (img.startsWith('http://') || img.startsWith('https://') || img.startsWith('data:')) {
    return img;
  }
  if (img.startsWith('/uploads/')) {
    const base = getApiBase() || 'http://192.168.1.11:4000';
    return `${base.replace(/\/$/, '')}${img}`;
  }
  return img;
};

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

export interface ToursResponse {
  success: boolean;
  data?: {
    tours: TourQualification[];
    packages?: TourPackage[];
    total: number;
  };
  error?: string;
}

export interface SingleTourResponse {
  success: boolean;
  message?: string;
  data?: TourQualification | TourPackage;
  error?: string;
}

export interface DeleteTourResponse {
  success: boolean;
  message?: string;
  error?: string;
}

export interface UploadTourImageResponse {
  success: boolean;
  url?: string;
  data?: { url?: string; path?: string };
  error?: string;
}

export interface TourClaimsResponse {
  success: boolean;
  claims?: TourClaim[];
  total?: number;
  error?: string;
}

export interface TourClaimActionResponse {
  success: boolean;
  message?: string;
  data?: TourClaim;
  error?: string;
}

const formatTourDate = (val?: unknown): string | undefined => {
  if (!val) return undefined;
  const s = String(val);
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) return s;
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
};

const normalizeTourClaimStatus = (rawStatus?: unknown): TourClaim['status'] => {
  const s = String(rawStatus || '').trim().toUpperCase();
  if (s === 'REJECTED' || s === 'DECLINED') return 'REJECTED';
  if (s === 'DISPATCHED') return 'DISPATCHED';
  if (s === 'APPROVED' || s === 'CONFIRMED' || s === 'GIVEN') return 'APPROVED';
  return 'CLAIMED';
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const normalizeTourClaim = (raw: any): TourClaim => {
  const userObj = raw?.user || raw?.member || raw?.associate || {};
  const tourObj = raw?.tour || raw?.tourPackage || raw?.package || {};

  const id = String(raw?.id ?? raw?._id ?? raw?.claimId ?? `TC-${Date.now()}`);
  const claimNo = raw?.claimNo ? String(raw.claimNo) : undefined;
  const memberCode = String(
    raw?.memberCode ??
    raw?.referralCode ??
    raw?.associateId ??
    userObj?.referralCode ??
    userObj?.memberCode ??
    raw?.memberId ??
    'SSH-MEMBER'
  );
  const memberName = String(
    raw?.memberName ??
    raw?.associateName ??
    raw?.userName ??
    userObj?.name ??
    userObj?.fullName ??
    'Associate'
  );
  const mobile = raw?.mobile ?? raw?.phone ?? userObj?.phone ?? userObj?.mobile;
  const destination = String(
    raw?.destination ??
    raw?.tourDestination ??
    raw?.rewardTitle ??
    tourObj?.destination ??
    'Leadership Tour'
  );
  const duration = String(
    raw?.duration ??
    raw?.tourDuration ??
    tourObj?.duration ??
    'Lifetime Validity'
  );
  const requiredRank = String(
    raw?.requiredRank ??
    raw?.rank ??
    tourObj?.rank ??
    'Ruby'
  );

  return {
    id,
    claimNo,
    memberId: raw?.memberId ? String(raw.memberId) : raw?.userId ? String(raw.userId) : undefined,
    memberCode,
    memberName,
    mobile: mobile ? String(mobile) : undefined,
    tourId: raw?.tourId ? String(raw.tourId) : tourObj?.id ? String(tourObj.id) : undefined,
    destination,
    duration,
    requiredRank,
    dispatchNotes: raw?.dispatchNotes ?? raw?.travelNotes ?? raw?.notes ?? undefined,
    adminNotes: raw?.adminNotes ?? raw?.approvalNotes ?? raw?.rejectionReason ?? undefined,
    voucherCode: raw?.voucherCode ?? raw?.travelVoucherNo ?? undefined,
    status: normalizeTourClaimStatus(raw?.status),
    claimedAt: formatTourDate(raw?.claimedAt ?? raw?.createdAt),
    approvedAt: formatTourDate(raw?.approvedAt ?? raw?.updatedAt)
  };
};

/**
 * Leadership Tours & Tour Packages CRUD Service (Swagger Aligned)
 * Backend REST API Endpoints:
 * - GET    /api/member/tours          (Fetch published tour packages & qualified leaders)
 * - POST   /api/admin/tours           (Create / publish new lifetime tour package - CreateTourDto)
 * - PUT    /api/admin/tours/:id       (Update tour specifications or issue voucher - UpdateTourDto)
 * - DELETE /api/admin/tours/:id       (Delete tour package from catalog)
 * - POST   /api/admin/upload?type=tours (Upload tour package image via multipart/form-data)
 */
export const tourService = {
  /**
   * 1. GET Tours Catalog & Qualified Leaders
   * Endpoint: GET /api/member/tours
   */
  async getTours(): Promise<ToursResponse> {
    try {
      const base = getApiBase();
      const res = await fetch(`${base}/api/member/tours`, {
        method: 'GET',
        headers: getAuthHeaders(true),
        cache: 'no-store'
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || errData.message || `Server responded with status ${res.status}`);
      }
      return await res.json();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn('[tourService.getTours] Backend fetch failed, falling back to local data:', msg);
      return {
        success: false,
        error: msg || 'Failed to fetch tours from backend server'
      };
    }
  },

  /**
   * 2. GET Single Tour Package / Qualification by ID
   * Fetches from /api/member/tours and locates matching record by id.
   */
  async getTourById(id: string): Promise<SingleTourResponse> {
    try {
      const res = await this.getTours();
      if (!res.success || !res.data) {
        throw new Error(res.error || 'Failed to fetch tours from backend');
      }

      const foundPkg = (res.data.packages || []).find(p => p.id === id);
      if (foundPkg) {
        return { success: true, data: foundPkg };
      }

      const foundTour = (res.data.tours || []).find(t => t.id === id);
      if (foundTour) {
        return { success: true, data: foundTour };
      }

      return {
        success: false,
        error: `Tour record "${id}" not found on server`
      };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      return {
        success: false,
        error: msg || `Failed to fetch tour ${id}`
      };
    }
  },

  /**
   * 3. POST Create New Tour Package (CreateTourDto)
   * Endpoint: POST /api/admin/tours
   */
  async createTour(tour: Partial<TourPackage & TourQualification> & { isCatalog?: boolean }): Promise<SingleTourResponse> {
    try {
      const base = getApiBase();
      const payload = {
        ...(tour.id ? { id: tour.id } : {}),
        rank: tour.rank || 'Ruby',
        destination: tour.destination || '',
        duration: tour.duration || '',
        ...(tour.tourType ? { tourType: tour.tourType } : {}),
        ...(tour.teamNeeded ? { teamNeeded: tour.teamNeeded } : {}),
        ...(tour.highlights ? { highlights: tour.highlights } : {}),
        ...(tour.image ? { image: tour.image } : {}),
        ...(tour.status ? { status: tour.status } : {}),
        ...(tour.notes ? { notes: tour.notes } : {}),
        isCatalog: tour.isCatalog ?? true,
        ...(tour.associateName ? { associateName: tour.associateName } : {}),
        ...(tour.associateId ? { associateId: tour.associateId } : {})
      };

      const res = await fetch(`${base}/api/admin/tours`, {
        method: 'POST',
        headers: getAuthHeaders(true),
        body: JSON.stringify(payload)
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || data.message || `Server responded with status ${res.status}`);
      }
      return data;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn('[tourService.createTour] Backend call failed:', msg);
      return {
        success: false,
        error: msg || 'Failed to create tour on backend server'
      };
    }
  },

  /**
   * 4. PUT Update Tour Specifications (UpdateTourDto)
   * Endpoint: PUT /api/admin/tours/:id
   */
  async updateTour(id: string, updates: Partial<TourPackage & TourQualification>): Promise<SingleTourResponse> {
    try {
      const base = getApiBase();
      const payload: Record<string, unknown> = {};
      if (updates.rank !== undefined) payload.rank = updates.rank;
      if (updates.destination !== undefined) payload.destination = updates.destination;
      if (updates.duration !== undefined) payload.duration = updates.duration;
      if (updates.tourType !== undefined) payload.tourType = updates.tourType;
      if (updates.teamNeeded !== undefined) payload.teamNeeded = updates.teamNeeded;
      if (updates.highlights !== undefined) payload.highlights = updates.highlights;
      if (updates.image !== undefined) payload.image = updates.image;
      if (updates.status !== undefined) payload.status = updates.status;
      if (updates.travelVoucherNo !== undefined) payload.travelVoucherNo = updates.travelVoucherNo;
      if (updates.notes !== undefined) payload.notes = updates.notes;

      const res = await fetch(`${base}/api/admin/tours/${encodeURIComponent(id)}`, {
        method: 'PUT',
        headers: getAuthHeaders(true),
        body: JSON.stringify(payload)
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || data.message || `Server responded with status ${res.status}`);
      }
      return data;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn(`[tourService.updateTour] Failed for ID ${id}:`, msg);
      return {
        success: false,
        error: msg || 'Failed to update tour on backend server'
      };
    }
  },

  /**
   * 5. PUT Issue Travel Voucher
   * Endpoint: PUT /api/admin/tours/:id
   */
  async issueVoucher(id: string, voucherNo: string): Promise<SingleTourResponse> {
    try {
      const base = getApiBase();
      const res = await fetch(`${base}/api/admin/tours/${encodeURIComponent(id)}`, {
        method: 'PUT',
        headers: getAuthHeaders(true),
        body: JSON.stringify({
          status: 'Confirmed',
          travelVoucherNo: voucherNo
        })
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || data.message || `Server responded with status ${res.status}`);
      }
      return data;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn(`[tourService.issueVoucher] Failed for ID ${id}:`, msg);
      return {
        success: false,
        error: msg || 'Failed to issue voucher on backend'
      };
    }
  },

  /**
   * 6. DELETE Tour Package
   * Endpoint: DELETE /api/admin/tours/:id
   */
  async deleteTour(id: string): Promise<DeleteTourResponse> {
    try {
      const base = getApiBase();
      const res = await fetch(`${base}/api/admin/tours/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: getAuthHeaders(true)
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || data.message || `Server responded with status ${res.status}`);
      }
      return data;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn(`[tourService.deleteTour] Failed for ID ${id}:`, msg);
      return {
        success: false,
        error: msg || 'Failed to delete tour on backend server'
      };
    }
  },

  /**
   * 7. POST Upload Admin Image directly to Cloudinary (unsigned upload)
   */
  async uploadAdminImage(file: File, type: 'tours' | 'products' | 'rewards' = 'tours'): Promise<UploadTourImageResponse> {
    try {
      const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || 'dmg9lwx9a';
      const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || 'ss-healthcare';
      const formData = new FormData();
      formData.append('file', file);
      formData.append('upload_preset', uploadPreset);
      formData.append('folder', `ss-healthcare/${type}`);

      const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
        method: 'POST',
        body: formData
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.secure_url) {
        throw new Error(data?.error?.message || `Upload failed with status ${res.status}`);
      }
      return {
        success: true,
        url: data.secure_url,
        data
      };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn(`[tourService.uploadAdminImage(${type})] Upload failed:`, msg);
      return {
        success: false,
        error: msg || 'Image upload failed'
      };
    }
  },

  async uploadTourImage(file: File): Promise<UploadTourImageResponse> {
    return this.uploadAdminImage(file, 'tours');
  },

  /**
   * 8. GET Tour Claim Requests
   * Endpoint: GET /api/admin/tours/claims
   */
  async getTourClaims(): Promise<TourClaimsResponse> {
    try {
      const base = getApiBase();
      const res = await fetch(`${base}/api/admin/tours/claims`, {
        method: 'GET',
        headers: getAuthHeaders(true),
        cache: 'no-store'
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || data.message || `Server responded with status ${res.status}`);
      }

      const rawList = Array.isArray(data?.data?.claims)
        ? data.data.claims
        : Array.isArray(data?.data?.tours)
        ? data.data.tours
        : Array.isArray(data?.claims)
        ? data.claims
        : Array.isArray(data?.data)
        ? data.data
        : Array.isArray(data)
        ? data
        : [];

      const claims = rawList.map(normalizeTourClaim);
      return {
        success: true,
        claims,
        total: Number(data?.data?.total ?? data?.total ?? claims.length)
      };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn('[tourService.getTourClaims] Backend fetch failed:', msg);
      return {
        success: false,
        error: msg || 'Failed to fetch tour claims from backend server'
      };
    }
  },

  /**
   * 9. POST Approve Tour Claim & Grant Access
   * Endpoint: POST /api/admin/tours/claims/:claimId/approve
   */
  async approveTourClaim(
    claimId: string,
    payload: { voucherCode?: string; notes?: string }
  ): Promise<TourClaimActionResponse> {
    try {
      const base = getApiBase();
      const res = await fetch(`${base}/api/admin/tours/claims/${encodeURIComponent(claimId)}/approve`, {
        method: 'POST',
        headers: getAuthHeaders(true),
        body: JSON.stringify({
          status: 'APPROVED',
          ...(payload.voucherCode ? { voucherCode: payload.voucherCode } : {}),
          ...(payload.notes ? { notes: payload.notes } : {})
        })
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || data.message || `Server responded with status ${res.status}`);
      }
      return {
        success: true,
        message: data.message || 'Tour claim approved and access granted!',
        data: data.data ? normalizeTourClaim(data.data) : undefined
      };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn(`[tourService.approveTourClaim] Failed for ID ${claimId}:`, msg);
      return {
        success: false,
        error: msg || 'Failed to approve tour claim on backend server'
      };
    }
  },

  /**
   * 10. POST Reject Tour Claim
   * Endpoint: POST /api/admin/tours/claims/:claimId/approve
   */
  async rejectTourClaim(claimId: string, notes: string): Promise<TourClaimActionResponse> {
    try {
      const base = getApiBase();
      const res = await fetch(`${base}/api/admin/tours/claims/${encodeURIComponent(claimId)}/approve`, {
        method: 'POST',
        headers: getAuthHeaders(true),
        body: JSON.stringify({
          status: 'REJECTED',
          notes
        })
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || data.message || `Server responded with status ${res.status}`);
      }
      return {
        success: true,
        message: data.message || 'Tour claim rejected.',
        data: data.data ? normalizeTourClaim(data.data) : undefined
      };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn(`[tourService.rejectTourClaim] Failed for ID ${claimId}:`, msg);
      return {
        success: false,
        error: msg || 'Failed to reject tour claim on backend server'
      };
    }
  }
};
