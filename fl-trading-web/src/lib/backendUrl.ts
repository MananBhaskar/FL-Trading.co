function normalizeHttpUrl(value?: string | null): string {
  const trimmed = (value || '').trim().replace(/\/+$/, '');
  return /^https?:\/\//i.test(trimmed) ? trimmed : '';
}

/**
 * Resolve the configured backend base URL for both browser and server routes.
 * Strips trailing slashes and ignores non-HTTP strings (such as raw DB DSNs).
 */
export function getBackendBaseUrl(): string {
  return (
    normalizeHttpUrl(process.env.NEXT_PUBLIC_DATABASE_URL) ||
    normalizeHttpUrl(process.env.NEXT_PUBLIC_API_BASE_URL) ||
    normalizeHttpUrl(process.env.DATABASE_URL) ||
    normalizeHttpUrl(process.env.database_url) ||
    normalizeHttpUrl(process.env.BACKEND_API_URL) ||
    ''
  );
}

/** Build a full backend API URL from an endpoint path (or return relative `/api/...` if unset). */
export function getBackendApiUrl(path: string): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${getBackendBaseUrl()}${normalizedPath}`;
}
