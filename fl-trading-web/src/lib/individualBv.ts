import { apiClient } from '@/services/apiClient';

function toFiniteNumber(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return null;
}

export async function fetchIndividualBv(): Promise<number | null> {
  if (apiClient.isMockMode()) return null;
  try {
    const res = await apiClient.get<any>('/api/business-volume/me');
    const lifetimeBv = toFiniteNumber(res?.data?.lifetimeBv ?? res?.lifetimeBv);
    return lifetimeBv;
  } catch {
    return null;
  }
}

/**
 * Resolve the member's own individual BV volume (never team BV).
 */
export function resolveIndividualBv(options: {
  isInactive?: boolean;
  apiLifetimeBv?: number | null;
  dashboardData?: any;
  walletData?: any;
  profileData?: any;
  user?: any;
}): number {
  const { isInactive = false, apiLifetimeBv, dashboardData, walletData, profileData, user } = options;
  if (isInactive) return 0;

  const fromApi = toFiniteNumber(apiLifetimeBv);
  if (fromApi !== null) return fromApi;

  return 0;
}
