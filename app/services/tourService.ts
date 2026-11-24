import { TourQualification, TourPackage } from '../types';

const getApiBase = () => {
  if (typeof window !== 'undefined') {
    return process.env.NEXT_PUBLIC_API_URL || '';
  }
  return process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:3001';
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

/**
 * Leadership Tours & Tour Packages CRUD Service
 * Backend REST API Endpoints:
 * - GET    /api/member/tours       (Fetch published tour packages & qualified leaders)
 * - POST   /api/admin/tours        (Create / publish new lifetime tour package)
 * - PUT    /api/admin/tours/:id    (Update tour specifications or issue voucher PNR)
 * - DELETE /api/admin/tours/:id    (Delete tour package from catalog)
 */
export const tourService = {
  /**
   * 1. GET Tours Catalog & Qualified Leaders
   * Endpoint: /api/member/tours
   */
  async getTours(): Promise<ToursResponse> {
    try {
      const base = getApiBase();
      const res = await fetch(`${base}/api/member/tours`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        cache: 'no-store'
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || `Server responded with status ${res.status}`);
      }
      return await res.json();
    } catch (err: any) {
      console.warn('[tourService.getTours] Backend fetch failed, falling back to local data:', err.message);
      return {
        success: false,
        error: err.message || 'Failed to fetch tours from backend server'
      };
    }
  },

  /**
   * 2. POST Create New Tour Package
   * Endpoint: /api/admin/tours
   */
  async createTour(tour: Partial<TourPackage & TourQualification>): Promise<SingleTourResponse> {
    try {
      const base = getApiBase();
      const res = await fetch(`${base}/api/admin/tours`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(tour)
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || `Server responded with status ${res.status}`);
      }
      return data;
    } catch (err: any) {
      console.warn('[tourService.createTour] Backend call failed, using local persistence:', err.message);
      return {
        success: false,
        error: err.message || 'Failed to create tour on backend server'
      };
    }
  },

  /**
   * 3. PUT Update Tour Specifications
   * Endpoint: /api/admin/tours/:id
   */
  async updateTour(id: string, updates: Partial<TourPackage & TourQualification>): Promise<SingleTourResponse> {
    try {
      const base = getApiBase();
      const res = await fetch(`${base}/api/admin/tours/${encodeURIComponent(id)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || `Server responded with status ${res.status}`);
      }
      return data;
    } catch (err: any) {
      console.warn(`[tourService.updateTour] Failed for ID ${id}, using local persistence:`, err.message);
      return {
        success: false,
        error: err.message || 'Failed to update tour on backend server'
      };
    }
  },

  /**
   * 4. PUT Issue Travel Voucher
   * Endpoint: /api/admin/tours/:id
   */
  async issueVoucher(id: string, voucherNo: string): Promise<SingleTourResponse> {
    try {
      const base = getApiBase();
      const res = await fetch(`${base}/api/admin/tours/${encodeURIComponent(id)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: 'Confirmed',
          travelVoucherNo: voucherNo
        })
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || `Server responded with status ${res.status}`);
      }
      return data;
    } catch (err: any) {
      console.warn(`[tourService.issueVoucher] Failed for ID ${id}:`, err.message);
      return {
        success: false,
        error: err.message || 'Failed to issue voucher on backend'
      };
    }
  },

  /**
   * 5. DELETE Tour Package
   * Endpoint: /api/admin/tours/:id
   */
  async deleteTour(id: string): Promise<DeleteTourResponse> {
    try {
      const base = getApiBase();
      const res = await fetch(`${base}/api/admin/tours/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' }
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || `Server responded with status ${res.status}`);
      }
      return data;
    } catch (err: any) {
      console.warn(`[tourService.deleteTour] Failed for ID ${id}:`, err.message);
      return {
        success: false,
        error: err.message || 'Failed to delete tour on backend server'
      };
    }
  }
};
