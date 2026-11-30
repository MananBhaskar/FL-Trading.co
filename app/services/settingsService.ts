import { CompanyConfig } from '../types';
import { getApiBase } from './tourService';

const getAuthHeaders = (): Record<string, string> => {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json'
  };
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

export interface SettingsResponse {
  success: boolean;
  message?: string;
  data?: CompanyConfig;
  updatedAt?: string;
  error?: string;
}

const normalizeCompanyConfig = (raw: Record<string, unknown>): CompanyConfig => ({
  name: String(raw.name || 'SS Healthcare Pvt. Ltd.'),
  tagline: String(raw.tagline || 'Empowering Women Health & Financial Freedom'),
  productBrand: String(raw.productBrand || 'Skyfee™ Anion Sanitary Pads'),
  gstNumber: String(raw.gstNumber || ''),
  cin: String(raw.cin || ''),
  isoNumber: String(raw.isoNumber || ''),
  supportEmail: String(raw.supportEmail || ''),
  supportPhone: String(raw.supportPhone || ''),
  address: String(raw.address || ''),
  closingSchedule: String(raw.closingSchedule || 'Every Sunday 12:00 AM IST'),
  withdrawalWindow: String(raw.withdrawalWindow || 'Anytime Claims 24/7 (Admin Approval)'),
  minWithdrawal: Number(raw.minWithdrawal ?? 300),
  tdsPercent: Number(raw.tdsPercent ?? 5),
  adminChargePercent: Number(raw.adminChargePercent ?? 5)
});

/**
 * Admin Platform & Company Settings Service
 * - GET /api/admin/settings
 * - PUT /api/admin/settings
 */
export const settingsService = {
  async getSettings(): Promise<SettingsResponse> {
    try {
      const base = getApiBase();
      const res = await fetch(`${base}/api/admin/settings`, {
        method: 'GET',
        headers: getAuthHeaders(),
        cache: 'no-store'
      });

      const body = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(body?.error || body?.message || `Server responded with status ${res.status}`);
      }

      const raw = body?.data && typeof body.data === 'object' ? body.data : body;
      return {
        success: body?.success !== false,
        data: raw ? normalizeCompanyConfig(raw) : undefined,
        updatedAt: body?.updatedAt
      };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn('[settingsService.getSettings] Fetch failed:', msg);
      return { success: false, error: msg || 'Failed to fetch settings' };
    }
  },

  async updateSettings(payload: Partial<CompanyConfig>): Promise<SettingsResponse> {
    try {
      const base = getApiBase();
      const res = await fetch(`${base}/api/admin/settings`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          ...(payload.name !== undefined ? { name: payload.name } : {}),
          ...(payload.tagline !== undefined ? { tagline: payload.tagline } : {}),
          ...(payload.productBrand !== undefined ? { productBrand: payload.productBrand } : {}),
          ...(payload.gstNumber !== undefined ? { gstNumber: payload.gstNumber } : {}),
          ...(payload.cin !== undefined ? { cin: payload.cin } : {}),
          ...(payload.isoNumber !== undefined ? { isoNumber: payload.isoNumber } : {}),
          ...(payload.supportEmail !== undefined ? { supportEmail: payload.supportEmail } : {}),
          ...(payload.supportPhone !== undefined ? { supportPhone: payload.supportPhone } : {}),
          ...(payload.address !== undefined ? { address: payload.address } : {}),
          ...(payload.closingSchedule !== undefined ? { closingSchedule: payload.closingSchedule } : {}),
          ...(payload.withdrawalWindow !== undefined ? { withdrawalWindow: payload.withdrawalWindow } : {}),
          ...(payload.minWithdrawal !== undefined ? { minWithdrawal: Number(payload.minWithdrawal) } : {}),
          ...(payload.tdsPercent !== undefined ? { tdsPercent: Number(payload.tdsPercent) } : {}),
          ...(payload.adminChargePercent !== undefined ? { adminChargePercent: Number(payload.adminChargePercent) } : {})
        })
      });

      const body = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(body?.error || body?.message || `Server responded with status ${res.status}`);
      }

      const raw = body?.data && typeof body.data === 'object' ? body.data : null;
      return {
        success: body?.success !== false,
        message: body?.message || 'Company settings updated successfully.',
        data: raw ? normalizeCompanyConfig(raw) : undefined,
        updatedAt: body?.updatedAt
      };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn('[settingsService.updateSettings] Failed:', msg);
      return { success: false, error: msg || 'Failed to update settings' };
    }
  }
};
