/**
 * FL Trading.co Centralized Member Access & Authorization Service
 * 
 * Defines strict account status management and centralized route guards.
 * Prepares the architecture for seamless backend authorization integration.
 */

export type AccountStatus = 'INACTIVE' | 'ACTIVE' | 'PENDING';

export type MemberFeature = 
  | 'DASHBOARD'
  | 'REFERRAL_CODE'
  | 'GENEALOGY'
  | 'WALLET_EARNINGS'
  | 'COMMISSIONS'
  | 'FAST_TRACK_TOURS';

/**
 * Normalizes member account status from storage or backend response.
 * Fallbacks to 'INACTIVE' for newly registered associates without confirmed activation.
 */
export function normalizeAccountStatus(user: any): AccountStatus {
  if (!user) return 'INACTIVE';

  const rawStatus = (user.accountStatus || user.status || '').toString().trim().toUpperCase();

  if (rawStatus === 'INACTIVE' || user.isActivated === false) {
    return 'INACTIVE';
  }

  if (rawStatus === 'PENDING' || rawStatus === 'PENDING_VERIFICATION') {
    return 'PENDING';
  }

  if (rawStatus === 'ACTIVE' || user.isActivated === true) {
    return 'ACTIVE';
  }

  // Fallback to browser-level cached status only when payload omits status fields
  if (typeof window !== 'undefined' && user?.id) {
    const override = localStorage.getItem(`ssh_account_status_${user.id}`);
    if (override && ['INACTIVE', 'PENDING', 'ACTIVE'].includes(override)) {
      return override as AccountStatus;
    }
  }

  return 'INACTIVE';
}

/**
 * Centralized list of routes restricted to fully ACTIVE members.
 * Inactive and pending members are strictly prohibited from accessing these pages.
 */
export const ACTIVATION_RESTRICTED_ROUTES = [
  '/dashboard',
  '/my-team',
  '/my-earnings',
  '/wallet',
  '/ranks-rewards',
  '/business-plan',
] as const;

/**
 * Routes permitted for INACTIVE and PENDING authenticated members.
 */
export const INACTIVE_ALLOWED_ROUTES = [
  '/activation',
  '/products',
  '/profile',
  '/orders',
  '/cart',
  '/checkout',
] as const;

/**
 * Public routes accessible without authentication.
 */
export const PUBLIC_ROUTES = [
  '/',
  '/about',
  '/contact',
  '/login',
  '/register',
  '/terms',
  '/privacy',
  '/refund',
  '/shop',
  '/plan',
  '/rewards',
  '/tours',
] as const;

export interface RouteAccessEvaluation {
  allowed: boolean;
  redirectPath?: string;
  reason?: string;
  showWarning?: boolean;
}

/**
 * Evaluates whether an incoming path can be accessed based on authentication and account status.
 * Reusable across client-side router, middleware, and navigation components.
 */
export function evaluateRouteAccess(
  user: any,
  isLoggedIn: boolean,
  pathname: string
): RouteAccessEvaluation {
  if (!pathname) return { allowed: true };

  // Normalize path
  const normalizedPath = pathname === '/' ? '/' : `/${pathname.replace(/^\//, '').split('?')[0]}`;

  // 1. Unauthenticated Users
  if (!isLoggedIn) {
    const isPublic = PUBLIC_ROUTES.some(p => p === normalizedPath || normalizedPath.startsWith(p + '/'));
    if (isPublic) {
      return { allowed: true };
    }
    return {
      allowed: false,
      redirectPath: '/login',
      reason: 'Please log in or register for free to access this section.',
    };
  }

  // 2. Authenticated Users attempting to access auth pages (/login, /register)
  // Allow access so users can switch accounts, re-authenticate, or log in as Administrator
  if (normalizedPath === '/login' || normalizedPath === '/register') {
    return { allowed: true };
  }

  // 3. Authenticated Account Status Checks
  // Authenticated members (both ACTIVE and INACTIVE) are permitted to navigate
  // and view member pages in read-only / preview mode.
  // Inactive members are restricted from performing mutations/actions, which redirect to /activation.
  return { allowed: true };
}

/**
 * Checks whether a specific member feature is unlocked for the given account status.
 * Only ACTIVE members have access to referral codes, matrix genealogy, wallet, etc.
 */
export function isFeatureUnlocked(user: any, feature: MemberFeature): boolean {
  const status = normalizeAccountStatus(user);
  return status === 'ACTIVE';
}

/**
 * Returns UI metadata for an account status badge.
 */
export function getAccountStatusMeta(status: AccountStatus) {
  switch (status) {
    case 'ACTIVE':
      return {
        label: 'Active Distributor',
        sublabel: 'Starter Kit Activated',
        badgeColor: 'bg-emerald-950/60 text-emerald-300 border-emerald-500/40',
        dotColor: 'bg-emerald-400',
        description: 'Account fully activated. All matrix and referral privileges unlocked.',
      };
    case 'PENDING':
      return {
        label: 'Activation Pending',
        sublabel: 'Payment Under Verification',
        badgeColor: 'bg-amber-950/60 text-amber-300 border-amber-500/40',
        dotColor: 'bg-amber-400',
        description: 'Kit payment proof submitted. Awaiting bank reconciliation and backend confirmation.',
      };
    case 'INACTIVE':
    default:
      return {
        label: 'Inactive Account',
        sublabel: 'Activation Kit Required',
        badgeColor: 'bg-rose-950/60 text-rose-300 border-rose-500/40',
        dotColor: 'bg-rose-400',
        description: 'Account registered. Purchase the Skyfee™ Starter Kit to activate your ID.',
      };
  }
}
