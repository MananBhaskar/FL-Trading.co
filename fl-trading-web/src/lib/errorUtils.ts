/**
 * Centralized error extraction & HTTP response parsing utilities.
 * Ensures NestJS ({ statusCode, message, errors }), Next.js API ({ error, message }),
 * HTML gateway errors (502/503), and network failures surface clear reasons to the UI.
 */

const GENERIC_HTTP_PHRASES = new Set([
  'bad request',
  'unauthorized',
  'forbidden',
  'not found',
  'conflict',
  'unprocessable entity',
  'too many requests',
  'internal server error',
  'bad gateway',
  'service unavailable',
  'gateway timeout',
]);

function collectMessages(value: unknown): string[] {
  if (!value) return [];
  if (typeof value === 'string') {
    const trimmed = value.trim();
    return trimmed ? [trimmed] : [];
  }
  if (Array.isArray(value)) {
    return value.flatMap((item) => collectMessages(item));
  }
  if (typeof value === 'object') {
    const obj = value as Record<string, unknown>;
    return [
      ...collectMessages(obj.message),
      ...collectMessages(obj.msg),
      ...collectMessages(obj.error),
    ];
  }
  return [];
}

function defaultStatusReason(status?: number, endpoint?: string): string {
  const target = endpoint ? ` on ${endpoint}` : '';
  switch (status) {
    case 400:
      return `Invalid request data${target}. Please check the entered fields.`;
    case 401:
      return `Authentication failed or session expired (HTTP 401). Please sign in again.`;
    case 403:
      return `Access denied (HTTP 403): your account does not have permission for this action.`;
    case 404:
      return `Requested record or endpoint was not found${target} (HTTP 404).`;
    case 409:
      return `Duplicate or conflicting record${target} (HTTP 409).`;
    case 413:
      return `Uploaded payload is too large (HTTP 413).`;
    case 422:
      return `Validation failed${target} (HTTP 422).`;
    case 429:
      return `Too many requests (HTTP 429). Please wait a few seconds and try again.`;
    case 500:
      return `Internal server error${target} (HTTP 500).`;
    case 502:
    case 503:
    case 504:
      return `Backend server is temporarily unavailable or waking up (HTTP ${status}). Please try again in a few seconds.`;
    default:
      return status && status >= 400
        ? `Request failed${target} (HTTP ${status}).`
        : 'An unexpected error occurred.';
  }
}

function formatWithStatus(message: string, status?: number): string {
  if (!status || status < 400) return message;
  if (message.includes(String(status))) return message;
  return `${message} (HTTP ${status})`;
}

export function isNetworkErrorMessage(msg?: string): boolean {
  if (!msg) return false;
  const lower = msg.toLowerCase();
  return (
    lower.includes('failed to fetch') ||
    lower.includes('networkerror') ||
    lower.includes('network request failed') ||
    lower.includes('load failed') ||
    lower.includes('err_connection') ||
    lower.includes('econnrefused')
  );
}

/**
 * Extracts a clear, human-readable error reason from an API response payload, Error, or string.
 */
export function extractErrorMessage(
  payload: unknown,
  fallback: string = 'Request failed. Please try again.',
  status?: number,
  endpoint?: string
): string {
  if (typeof payload === 'string') {
    const trimmed = payload.trim();
    if (!trimmed) {
      return status ? defaultStatusReason(status, endpoint) : fallback;
    }
    if (trimmed.startsWith('<')) {
      return defaultStatusReason(status || 502, endpoint);
    }
    if (isNetworkErrorMessage(trimmed)) {
      return `Unable to reach the server${endpoint ? ` (${endpoint})` : ''}. Check your internet connection or wait a moment if the backend is starting up.`;
    }
    return formatWithStatus(trimmed, status);
  }

  if (payload && typeof payload === 'object') {
    const obj = payload as Record<string, any>;
    const resolvedStatus =
      typeof status === 'number' && status > 0
        ? status
        : typeof obj.status === 'number' && obj.status > 0
        ? obj.status
        : typeof obj.statusCode === 'number' && obj.statusCode > 0
        ? obj.statusCode
        : undefined;

    // If payload is an ApiError / Error wrapping response JSON in .data
    if (obj.data && typeof obj.data === 'object' && ('message' in obj.data || 'errors' in obj.data || 'error' in obj.data)) {
      const fromData = extractErrorMessage(obj.data, '', resolvedStatus, endpoint);
      if (fromData) return fromData;
    }

    // Gather validation error arrays first (NestJS ValidationPipe / AllExceptionsFilter)
    const arrayErrors = Array.from(
      new Set([
        ...collectMessages(obj.errors),
        ...(Array.isArray(obj.message) ? collectMessages(obj.message) : []),
      ])
    );

    const rawMessage = typeof obj.message === 'string' ? obj.message.trim() : '';
    const rawError = typeof obj.error === 'string' ? obj.error.trim() : '';
    const rawReason = typeof obj.reason === 'string' ? obj.reason.trim() : '';
    const rawDetails = typeof obj.details === 'string' ? obj.details.trim() : '';

    // Prefer detailed message/errors over generic HTTP phrases like "Bad Request"
    if (arrayErrors.length > 0) {
      const combined = arrayErrors.slice(0, 3).join('; ');
      if (rawMessage && !arrayErrors.includes(rawMessage) && !GENERIC_HTTP_PHRASES.has(rawMessage.toLowerCase())) {
        return formatWithStatus(`${rawMessage}: ${combined}`, resolvedStatus);
      }
      return formatWithStatus(combined, resolvedStatus);
    }

    const specificCandidates = [rawMessage, rawError, rawReason, rawDetails].filter(
      (msg) => msg && !GENERIC_HTTP_PHRASES.has(msg.toLowerCase())
    );
    if (specificCandidates.length > 0) {
      const chosen = specificCandidates[0];
      if (isNetworkErrorMessage(chosen)) {
        return `Unable to reach the server${endpoint ? ` (${endpoint})` : ''}. Check your internet connection or wait a moment if the backend is starting up.`;
      }
      return formatWithStatus(chosen, resolvedStatus);
    }

    if (resolvedStatus && resolvedStatus >= 400) {
      return defaultStatusReason(resolvedStatus, endpoint);
    }

    if (rawError) return rawError;
    if (rawMessage) return rawMessage;
  }

  return status && status >= 400 ? defaultStatusReason(status, endpoint) : fallback;
}

export function normalizeThrownError(
  err: unknown,
  fallback: string = 'Something went wrong. Please try again.',
  endpoint?: string
): string {
  if (!err) return fallback;
  if (err instanceof Error && err.name === 'AbortError') {
    return `Request timed out${endpoint ? ` (${endpoint})` : ''}. The backend server took too long to respond.`;
  }
  return extractErrorMessage(err, fallback, undefined, endpoint);
}

export interface ParsedFetchResult<T = any> {
  ok: boolean;
  status: number;
  data: T;
  errorMessage?: string;
}

/**
 * Safely reads a fetch Response (JSON, plain text, or HTML) and computes a clear errorMessage if failed.
 */
export async function parseFetchResponse<T = any>(
  response: Response,
  endpoint?: string
): Promise<ParsedFetchResult<T>> {
  let text = '';
  try {
    text = await response.text();
  } catch {
    text = '';
  }

  let data: any = {};
  if (text.trim()) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { rawText: text };
    }
  }

  const isBodyFailure = Boolean(data && typeof data === 'object' && data.success === false);
  const ok = response.ok && !isBodyFailure;

  if (!ok) {
    const errorMessage = extractErrorMessage(
      data?.rawText ? data.rawText : data,
      defaultStatusReason(response.status, endpoint),
      response.status,
      endpoint
    );
    return {
      ok: false,
      status: response.status,
      data,
      errorMessage,
    };
  }

  return {
    ok: true,
    status: response.status,
    data: data as T,
  };
}
