'use client';

export const getAdminAuthToken = (): string => {
  if (typeof window === 'undefined') return '';
  return (
    localStorage.getItem('ssh_admin_token') ||
    localStorage.getItem('ssh_auth_token') ||
    localStorage.getItem('ssh_token') ||
    localStorage.getItem('token') ||
    ''
  ).trim();
};

export const getAdminAuthHeaders = (isJson = true): Record<string, string> => {
  const headers: Record<string, string> = {};
  if (isJson) {
    headers['Content-Type'] = 'application/json';
  }
  const token = getAdminAuthToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

export const clearAdminSessionStorage = () => {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('ssh_admin_auth');
  localStorage.removeItem('ssh_admin_token');
  localStorage.removeItem('ssh_auth_token');
  localStorage.removeItem('ssh_token');
  localStorage.removeItem('token');
  localStorage.removeItem('ssh_admin_user');
};

export const notifyAdminUnauthorized = (message?: string) => {
  clearAdminSessionStorage();
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('ssh-admin-unauthorized', {
        detail: { message: message || 'Session expired or unauthorized (401). Please log in again.' }
      })
    );
  }
};

export async function adminFetch(
  input: RequestInfo | URL,
  init: RequestInit & { isJson?: boolean } = {}
): Promise<Response> {
  const { isJson, headers: initHeaders, ...rest } = init;
  const isFormData = typeof FormData !== 'undefined' && rest.body instanceof FormData;
  const shouldSetJson = isJson !== undefined ? isJson : !isFormData;

  const mergedHeaders = new Headers(initHeaders);
  if (shouldSetJson && !mergedHeaders.has('Content-Type')) {
    mergedHeaders.set('Content-Type', 'application/json');
  }
  const token = getAdminAuthToken();
  if (token && !mergedHeaders.has('Authorization')) {
    mergedHeaders.set('Authorization', `Bearer ${token}`);
  }

  const res = await fetch(input, {
    ...rest,
    headers: mergedHeaders
  });

  if (res.status === 401) {
    const urlStr = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
    if (!urlStr.includes('/api/admin/auth/login') && !urlStr.includes('/api/admin/auth/logout')) {
      const cloned = res.clone();
      const errBody = await cloned.json().catch(() => ({}));
      const msg = errBody?.error || errBody?.message || 'Unauthorized (401). Please log in again.';
      notifyAdminUnauthorized(msg);
    }
  }

  return res;
}
