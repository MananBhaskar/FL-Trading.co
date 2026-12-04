import { ContactQuery } from '../types';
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

const formatQueryDate = (val?: unknown): string | undefined => {
  if (!val) return undefined;
  const s = String(val);
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) return s;
  return d.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

const normalizeQueryStatus = (rawStatus?: unknown): ContactQuery['status'] => {
  const s = String(rawStatus || '').trim().toUpperCase();
  if (s === 'RESOLVED' || s === 'CLOSED' || s === 'DONE') return 'RESOLVED';
  if (s === 'IN_PROGRESS' || s === 'REPLIED' || s === 'OPEN') return 'IN_PROGRESS';
  return 'PENDING';
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const normalizeContactQuery = (raw: any): ContactQuery => ({
  id: String(raw?.id ?? raw?._id ?? `QRY-${Date.now()}`),
  name: String(raw?.name ?? raw?.fullName ?? 'Visitor'),
  phone: String(raw?.phone ?? raw?.mobile ?? ''),
  email: String(raw?.email ?? ''),
  associateId: raw?.associateId
    ? String(raw.associateId)
    : raw?.referralCode
    ? String(raw.referralCode)
    : raw?.memberCode
    ? String(raw.memberCode)
    : undefined,
  category: String(raw?.category ?? raw?.subject ?? 'General Inquiry'),
  message: String(raw?.message ?? raw?.query ?? raw?.description ?? ''),
  status: normalizeQueryStatus(raw?.status),
  adminNotes: raw?.adminNotes ?? raw?.reply ?? raw?.remarks ?? undefined,
  createdAt: formatQueryDate(raw?.createdAt ?? raw?.submittedAt),
  updatedAt: formatQueryDate(raw?.updatedAt)
});

export interface QueriesListResponse {
  success: boolean;
  queries?: ContactQuery[];
  total?: number;
  endpointMissing?: boolean;
  error?: string;
}

export interface QueryActionResponse {
  success: boolean;
  message?: string;
  data?: ContactQuery;
  endpointMissing?: boolean;
  error?: string;
}

const QUERY_ENDPOINTS = ['/api/admin/contact', '/api/admin/inquiries', '/api/admin/queries'];

export const queryService = {
  async getQueries(): Promise<QueriesListResponse> {
    const base = getApiBase();
    let lastError = 'Failed to fetch contact queries';
    let allNotFound = true;

    for (const path of QUERY_ENDPOINTS) {
      try {
        const res = await fetch(`${base}${path}`, {
          method: 'GET',
          headers: getAuthHeaders(),
          cache: 'no-store'
        });

        if (res.status === 404) {
          continue;
        }
        allNotFound = false;

        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          lastError = data.error || data.message || `Server responded with status ${res.status}`;
          continue;
        }

        const rawList = Array.isArray(data?.data?.queries)
          ? data.data.queries
          : Array.isArray(data?.data?.inquiries)
          ? data.data.inquiries
          : Array.isArray(data?.data?.contacts)
          ? data.data.contacts
          : Array.isArray(data?.queries)
          ? data.queries
          : Array.isArray(data?.inquiries)
          ? data.inquiries
          : Array.isArray(data?.contacts)
          ? data.contacts
          : Array.isArray(data?.data)
          ? data.data
          : Array.isArray(data)
          ? data
          : [];

        const queries = rawList.map(normalizeContactQuery);
        return {
          success: true,
          queries,
          total: Number(data?.data?.total ?? data?.total ?? queries.length)
        };
      } catch (err: unknown) {
        allNotFound = false;
        lastError = err instanceof Error ? err.message : String(err);
      }
    }

    return {
      success: false,
      endpointMissing: allNotFound,
      error: allNotFound
        ? 'Backend endpoint (/api/admin/contact) is not deployed yet.'
        : lastError
    };
  },

  async updateQueryStatus(
    id: string,
    status: ContactQuery['status'],
    adminNotes?: string
  ): Promise<QueryActionResponse> {
    const base = getApiBase();
    let lastError = 'Failed to update query status';
    let allNotFound = true;

    for (const path of QUERY_ENDPOINTS) {
      try {
        const res = await fetch(`${base}${path}/${encodeURIComponent(id)}`, {
          method: 'PATCH',
          headers: getAuthHeaders(),
          body: JSON.stringify({
            status,
            ...(adminNotes !== undefined ? { adminNotes } : {})
          })
        });

        if (res.status === 404) {
          continue;
        }
        allNotFound = false;

        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          lastError = data.error || data.message || `Server responded with status ${res.status}`;
          continue;
        }

        return {
          success: true,
          message: data.message || 'Query status updated!',
          data: data.data ? normalizeContactQuery(data.data) : undefined
        };
      } catch (err: unknown) {
        allNotFound = false;
        lastError = err instanceof Error ? err.message : String(err);
      }
    }

    return {
      success: false,
      endpointMissing: allNotFound,
      error: lastError
    };
  },

  async deleteQuery(id: string): Promise<QueryActionResponse> {
    const base = getApiBase();
    let lastError = 'Failed to delete query';
    let allNotFound = true;

    for (const path of QUERY_ENDPOINTS) {
      try {
        const res = await fetch(`${base}${path}/${encodeURIComponent(id)}`, {
          method: 'DELETE',
          headers: getAuthHeaders()
        });

        if (res.status === 404) {
          continue;
        }
        allNotFound = false;

        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          lastError = data.error || data.message || `Server responded with status ${res.status}`;
          continue;
        }

        return {
          success: true,
          message: data.message || 'Query deleted!'
        };
      } catch (err: unknown) {
        allNotFound = false;
        lastError = err instanceof Error ? err.message : String(err);
      }
    }

    return {
      success: false,
      endpointMissing: allNotFound,
      error: lastError
    };
  }
};
