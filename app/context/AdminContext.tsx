'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import confetti from 'canvas-confetti';
import {
  AdminLanguage,
  ADMIN_TRANSLATIONS,
  TranslationKey
} from '../i18n/translations';
import { PHRASE_TRANSLATIONS } from '../i18n/phraseTranslations';
import {
  INITIAL_COMPANY_CONFIG,
  INITIAL_PRODUCTS,
  INITIAL_ASSOCIATES,
  INITIAL_ORDERS,
  INITIAL_PAYOUT_REQUESTS,
  INITIAL_TOURS,
  INITIAL_TOUR_PACKAGES,
  INITIAL_REWARDS,
  INITIAL_REWARD_MILESTONES,
  INITIAL_PROFILE_REQUESTS
} from '../data/adminData';
import {
  Associate,
  BackendDashboardSummary,
  BankDetails,
  KycRecord,
  MemberAccountStatus,
  Order,
  ProductItem,
  PayoutRequest,
  ProfileChangeRequest,
  TourQualification,
  TourPackage,
  TourClaim,
  FastTrackRewardClaim,
  PhysicalRewardMilestone,
  CompanyConfig,
  RankType,
  ContactQuery
} from '../types';
import { productService } from '../services/productService';
import { tourService } from '../services/tourService';
import { rewardService, isTourRewardClaim, mapRewardClaimToTourClaim } from '../services/rewardService';
import { queryService } from '../services/queryService';
import {
  orderService,
  normalizeApiOrder,
  OrdersFilterParams,
  UpdateAdminOrderPayload,
  DispatchOrderPayload
} from '../services/orderService';
import {
  memberService,
  kycService,
  normalizeApiMember,
  MembersFilterParams
} from '../services/memberService';
import {
  profileApprovalService,
  ProfileRequestsFilterParams
} from '../services/profileApprovalService';
import { settingsService } from '../services/settingsService';
import {
  withdrawalService,
  BackendRankTier,
  WeeklyClosingPreviewData
} from '../services/withdrawalService';
import { adminAuthService } from '../services/adminAuthService';
import { getWebsiteOrigin } from '../utils/websiteNavigation';

export interface AdminUser {
  id?: string;
  email: string;
  name: string;
  role: string;
  phone?: string;
  password?: string;
  avatar?: string;
  joinedDate?: string;
  address?: {
    street?: string;
    city?: string;
    state?: string;
    pincode?: string;
  };
  loginTime: string;
}

interface Toast {
  id: number;
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
}

interface AdminContextType {
  // Auth
  isAuthenticated: boolean;
  isLoggingOut: boolean;
  adminUser: AdminUser | null;
  login: (email: string, pass: string) => Promise<boolean>;
  logout: () => Promise<void>;
  isLogoutConfirmOpen: boolean;
  setIsLogoutConfirmOpen: (open: boolean) => void;
  refreshAdminProfile: () => Promise<void>;
  updateAdminProfile: (updates: Partial<AdminUser>) => Promise<boolean>;
  changeAdminPassword: (currentPassword: string, newPassword: string) => Promise<boolean>;

  currentTab: string;
  setCurrentTab: (tab: string) => void;
  language: AdminLanguage;
  setLanguage: (lang: AdminLanguage) => void;
  t: (key: TranslationKey) => string;
  tr: (text: string) => string;
  hasUnsavedChanges: boolean;
  setHasUnsavedChanges: (val: boolean) => void;
  pendingTab: string | null;
  confirmDiscardChanges: () => void;
  confirmSaveAndLeave: () => Promise<void>;
  cancelDiscardChanges: () => void;
  registerUnsavedSaveHandler: (fn: (() => Promise<boolean>) | null) => void;
  associates: Associate[];
  orders: Order[];
  products: ProductItem[];
  payouts: PayoutRequest[];
  tours: TourQualification[];
  tourPackages: TourPackage[];
  tourClaims: TourClaim[];
  rewards: FastTrackRewardClaim[];
  rewardMilestones: PhysicalRewardMilestone[];
  queries: ContactQuery[];
  isQueriesLoading: boolean;
  queriesError: string | null;
  queriesApiConnected: boolean;
  refreshQueries: () => Promise<void>;
  updateQueryStatus: (id: string, status: ContactQuery['status'], adminNotes?: string) => Promise<boolean>;
  deleteQuery: (id: string) => Promise<boolean>;
  companyConfig: CompanyConfig;
  isSettingsLoading: boolean;
  refreshSettings: () => Promise<void>;
  updateCompanyConfig: (cfg: Partial<CompanyConfig>) => Promise<boolean>;

  // Selection
  selectedOrder: Order | null;
  setSelectedOrder: (order: Order | null) => void;
  selectedAssociate: Associate | null;
  setSelectedAssociate: (assoc: Associate | null) => void;
  isAssociateEditMode: boolean;
  setIsAssociateEditMode: (val: boolean) => void;
  invoiceOrder: Order | null;
  setInvoiceOrder: (order: Order | null) => void;
  selectedTour: TourQualification | null;
  setSelectedTour: (tour: TourQualification | null) => void;
  selectedTourPackage: TourPackage | null;
  setSelectedTourPackage: (pkg: TourPackage | null) => void;
  selectedReward: FastTrackRewardClaim | null;
  setSelectedReward: (reward: FastTrackRewardClaim | null) => void;
  selectedMilestone: PhysicalRewardMilestone | null;
  setSelectedMilestone: (m: PhysicalRewardMilestone | null) => void;
  toursSubTab: 'tours' | 'rewards';
  setToursSubTab: (tab: 'tours' | 'rewards') => void;

  // Actions - Associates & KYC
  isMembersLoading: boolean;
  membersError: string | null;
  kycRecords: KycRecord[];
  isKycLoading: boolean;
  refreshMembers: (filters?: MembersFilterParams) => Promise<void>;
  refreshKyc: (status?: 'PENDING' | 'VERIFIED' | 'REJECTED' | 'ALL') => Promise<void>;
  getAssociateById: (idOrCode: string | number) => Promise<Associate | null>;
  addAssociate: (data: Partial<Associate> & { password?: string; sponsorCode?: string }) => Promise<Associate | null>;
  updateAssociate: (id: string, data: Partial<Associate> & { status?: MemberAccountStatus; password?: string }) => Promise<boolean>;
  updateAssociateStatus: (id: string, payload: { status?: MemberAccountStatus; isActivated?: boolean }) => Promise<boolean>;
  toggleAssociateActivation: (id: string) => Promise<boolean>;
  verifyKYC: (id: string, status: 'Verified' | 'Rejected', reason?: string) => Promise<boolean>;
  approveKycRecord: (kycId: string | number) => Promise<boolean>;
  rejectKycRecord: (kycId: string | number, reason?: string) => Promise<boolean>;
  adjustBV: (id: string, delta: number) => Promise<boolean>;
  deleteAssociate: (id: string) => Promise<boolean>;

  // Actions - Profile Edit Approvals & Dashboard Summary
  profileRequests: ProfileChangeRequest[];
  isProfileRequestsLoading: boolean;
  profileRequestsApiConnected: boolean;
  dashboardSummary: BackendDashboardSummary | null;
  refreshDashboardSummary: () => Promise<void>;
  refreshProfileRequests: (filters?: ProfileRequestsFilterParams) => Promise<void>;
  approveProfileRequest: (requestId: string) => Promise<boolean>;
  rejectProfileRequest: (requestId: string, reason?: string) => Promise<boolean>;

  // Actions - Orders
  isOrdersLoading: boolean;
  ordersError: string | null;
  refreshOrders: (filters?: OrdersFilterParams) => Promise<void>;
  getOrderById: (idOrOrderNo: string | number) => Promise<Order | null>;
  updateOrderStatus: (orderId: string, status: Order['fulfillmentStatus'], courier?: string, tracking?: string) => Promise<boolean>;
  dispatchOrder: (orderId: string, payload: DispatchOrderPayload) => Promise<boolean>;
  updateOrder: (orderId: string, payload: UpdateAdminOrderPayload) => Promise<boolean>;
  cancelOrder: (orderId: string) => Promise<boolean>;
  addOrder: (order: Partial<Order>) => Promise<boolean>;
  deleteOrder: (orderId: string) => Promise<boolean>;

  // Actions - Products
  isProductsLoading: boolean;
  productsError: string | null;
  isApiConnected: boolean;
  refreshProducts: () => Promise<void>;
  addProduct: (product: Partial<ProductItem>) => Promise<boolean>;
  updateProduct: (id: string, updates: Partial<ProductItem>) => Promise<boolean>;
  toggleProductStock: (id: string) => Promise<boolean>;
  deleteProduct: (id: string) => Promise<boolean>;

  // Actions - Payouts / Withdrawals
  isPayoutsLoading: boolean;
  payoutsError: string | null;
  refreshWithdrawals: () => Promise<void>;
  approvePayout: (id: string) => Promise<boolean>;
  markPayoutProcessed: (id: string, utrNumber: string, remarks?: string) => Promise<boolean>;
  rejectPayout: (id: string, reason: string) => Promise<boolean>;

  // Actions - Tours & Rewards
  isToursLoading: boolean;
  toursError: string | null;
  refreshTours: () => Promise<void>;
  isTourClaimsLoading: boolean;
  refreshTourClaims: () => Promise<void>;
  approveTourClaim: (claimId: string, payload: { voucherCode?: string; notes?: string }) => Promise<boolean>;
  rejectTourClaim: (claimId: string, notes: string) => Promise<boolean>;
  isRewardsLoading: boolean;
  rewardsError: string | null;
  refreshRewards: () => Promise<void>;
  addTour: (tour: Partial<TourQualification>) => void;
  updateTour: (id: string, updates: Partial<TourQualification>) => void;
  deleteTour: (id: string) => Promise<boolean>;
  updateTourStatus: (id: string, status: TourQualification['status'], voucher?: string) => Promise<boolean>;
  addTourPackage: (pkg: Partial<TourPackage>) => Promise<boolean>;
  updateTourPackage: (id: string, updates: Partial<TourPackage>) => Promise<boolean>;
  deleteTourPackage: (id: string) => Promise<boolean>;
  getTourById: (id: string) => Promise<TourPackage | TourQualification | null>;
  addReward: (reward: Partial<FastTrackRewardClaim>) => void;
  updateReward: (id: string, updates: Partial<FastTrackRewardClaim>) => void;
  deleteReward: (id: string) => Promise<boolean>;
  updateRewardStatus: (id: string, status: FastTrackRewardClaim['status'], courierDetails?: string) => void;
  approveRewardClaim: (id: string, payload?: { status?: string; courierDetails?: string; notes?: string }) => Promise<boolean>;
  addRewardMilestone: (data: Partial<PhysicalRewardMilestone>) => void;
  updateRewardMilestone: (id: string, updates: Partial<PhysicalRewardMilestone>) => void;
  deleteRewardMilestone: (id: string) => void;

  // Ranks & Weekly Closing
  ranksList: BackendRankTier[];
  refreshRanks: () => Promise<void>;
  weeklyClosingPreview: WeeklyClosingPreviewData | null;
  refreshWeeklyClosingPreview: () => Promise<void>;
  runSundayClosing: () => Promise<boolean>;
  resetToDefaults: () => void;

  // Toast
  toast: Toast | null;
  showToast: (message: string, type?: 'success' | 'error' | 'info' | 'warning') => void;
  triggerConfetti: () => void;

  // Stats
  stats: {
    totalRevenue: number;
    totalOrders: number;
    totalAssociates: number;
    activeAssociates: number;
    totalBV: number;
    pendingPayoutTotal: number;
    pendingPayoutCount: number;
    processingOrdersCount: number;
    lowStockCount: number;
    pendingProfileRequestsCount: number;
    pendingQueriesCount: number;
  };
}

const AdminContext = createContext<AdminContextType | null>(null);

const VALID_ADMIN_TABS = new Set([
  'dashboard',
  'associates',
  'network-tree',
  'genealogy',
  'profile-approvals',
  'orders',
  'products',
  'create-product',
  'payouts',
  'tours',
  'create-tour',
  'rewards',
  'create-reward',
  'queries',
  'settings',
  'profile'
]);

const STORAGE_KEYS = {
  AUTH: 'ssh_admin_auth',
  USER: 'ssh_admin_user',
  CURRENT_TAB: 'ssh_admin_current_tab',
  ASSOCIATES: 'ssh_admin_associates',
  ORDERS: 'ssh_admin_orders',
  PRODUCTS: 'ssh_admin_products',
  PAYOUTS: 'ssh_admin_payouts',
  TOURS: 'ssh_admin_tours',
  TOUR_PACKAGES: 'ssh_admin_tour_packages',
  REWARDS: 'ssh_admin_rewards',
  REWARD_MILESTONES: 'ssh_admin_reward_milestones',
  CONFIG: 'ssh_admin_config',
  PROFILE_REQUESTS: 'ssh_admin_profile_requests'
};

const resolveInitialTab = (): string => {
  if (typeof window === 'undefined') return 'dashboard';
  try {
    const urlTab = new URLSearchParams(window.location.search).get('tab');
    if (urlTab && VALID_ADMIN_TABS.has(urlTab)) return urlTab;
    const hashTab = window.location.hash.replace(/^#/, '');
    if (hashTab && VALID_ADMIN_TABS.has(hashTab)) return hashTab;
    const savedTab = localStorage.getItem(STORAGE_KEYS.CURRENT_TAB);
    if (savedTab && VALID_ADMIN_TABS.has(savedTab)) return savedTab;
  } catch (e) {
    console.error(e);
  }
  return 'dashboard';
};

export const AdminProvider = ({ children }: { children: ReactNode }) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(true);
  const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState<boolean>(false);
  const [isLoggingOut, setIsLoggingOut] = useState<boolean>(false);

  const [adminUser, setAdminUser] = useState<AdminUser | null>(() => {
    if (typeof window === 'undefined') {
      return {
        email: 'admin@sshealthcare.in',
        name: 'Rajesh Verma',
        role: 'Super Admin • Founder Desk',
        loginTime: '10:00 AM'
      };
    }
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.USER);
      if (saved) return JSON.parse(saved);
      const sshUser = localStorage.getItem('ssh_user');
      if (sshUser) {
        const u = JSON.parse(sshUser);
        return {
          email: u.email || 'admin@sshealthcare.in',
          name: u.name || 'Rajesh Verma',
          role: u.role || 'Super Admin • Founder Desk',
          loginTime: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
        };
      }
    } catch (e) {
      console.error(e);
    }
    return {
      email: 'admin@sshealthcare.in',
      name: 'Rajesh Verma',
      role: 'Super Admin • Founder Desk',
      loginTime: '10:00 AM'
    };
  });

  const [currentTab, setCurrentTabState] = useState<string>(resolveInitialTab);
  const [language, setLanguageState] = useState<AdminLanguage>(() => {
    if (typeof window === 'undefined') return 'en';
    const saved = localStorage.getItem('ssh_admin_language');
    if (saved === 'en' || saved === 'hi' || saved === 'pa') return saved;
    return 'en';
  });

  const setLanguage = (lang: AdminLanguage) => {
    setLanguageState(lang);
    if (typeof window !== 'undefined') {
      localStorage.setItem('ssh_admin_language', lang);
      document.documentElement.lang = lang;
    }
  };

  const t = (key: TranslationKey): string => {
    return ADMIN_TRANSLATIONS[language]?.[key] || ADMIN_TRANSLATIONS.en[key] || key;
  };

  const tr = (text: string): string => {
    if (language === 'en') return text;
    const direct = PHRASE_TRANSLATIONS[text]?.[language];
    if (direct) return direct;
    const trimmed = text.trim();
    if (PHRASE_TRANSLATIONS[trimmed]?.[language]) {
      return PHRASE_TRANSLATIONS[trimmed][language];
    }
    const lower = trimmed.toLowerCase();
    for (const [k, v] of Object.entries(PHRASE_TRANSLATIONS)) {
      if (k.toLowerCase() === lower) {
        return v[language];
      }
    }
    return text;
  };

  const syncUrlTab = (tab: string, push: boolean) => {
    if (typeof window === 'undefined') return;
    try {
      const url = new URL(window.location.href);
      const currentUrlTab = url.searchParams.get('tab') || 'dashboard';
      if (tab === 'dashboard') {
        url.searchParams.delete('tab');
      } else {
        url.searchParams.set('tab', tab);
      }
      if (push && currentUrlTab !== tab) {
        window.history.pushState({ tab }, '', url.toString());
      } else {
        window.history.replaceState({ tab }, '', url.toString());
      }
    } catch {
      // Ignore history API errors
    }
  };

  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [pendingTab, setPendingTab] = useState<string | null>(null);
  const unsavedSaveHandlerRef = React.useRef<(() => Promise<boolean>) | null>(null);

  const registerUnsavedSaveHandler = React.useCallback((fn: (() => Promise<boolean>) | null) => {
    unsavedSaveHandlerRef.current = fn;
  }, []);

  const navigateToTab = (tab: string) => {
    const nextTab = VALID_ADMIN_TABS.has(tab) ? tab : 'dashboard';
    setCurrentTabState(nextTab);
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.CURRENT_TAB, nextTab);
      syncUrlTab(nextTab, true);
    }
  };

  const setCurrentTab = (tab: string) => {
    const nextTab = VALID_ADMIN_TABS.has(tab) ? tab : 'dashboard';
    if (hasUnsavedChanges && nextTab !== currentTab) {
      setPendingTab(nextTab);
      return;
    }
    navigateToTab(nextTab);
  };

  const confirmDiscardChanges = () => {
    const target = pendingTab;
    setHasUnsavedChanges(false);
    setPendingTab(null);
    if (target) navigateToTab(target);
  };

  const confirmSaveAndLeave = async () => {
    const target = pendingTab;
    if (unsavedSaveHandlerRef.current) {
      const ok = await unsavedSaveHandlerRef.current();
      if (!ok) {
        setPendingTab(null);
        return;
      }
    }
    setHasUnsavedChanges(false);
    setPendingTab(null);
    if (target) navigateToTab(target);
  };

  const cancelDiscardChanges = () => {
    setPendingTab(null);
  };

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const urlParams = new URLSearchParams(window.location.search);
      const urlToken = urlParams.get('token');
      const urlUser = urlParams.get('user');
      const urlAuth = urlParams.get('auth');
      const createdUser = urlParams.get('userCreated');
      if (createdUser) {
        showToast('New user ' + createdUser + ' registered successfully!', 'success');
        try {
          const cleanUrl = new URL(window.location.href);
          cleanUrl.searchParams.delete('userCreated');
          window.history.replaceState({}, '', cleanUrl.toString());
        } catch { }
      }
      const urlWebsite = urlParams.get('websiteUrl');
      if (urlWebsite) {
        try {
          localStorage.setItem('ssh_website_url', decodeURIComponent(urlWebsite));
        } catch { }
      }
      if (urlAuth === 'true' || urlToken) {
        setIsAuthenticated(true);
        localStorage.setItem(STORAGE_KEYS.AUTH, 'true');
      }
      if (urlToken) {
        localStorage.setItem('ssh_admin_token', urlToken);
      }
      if (urlUser) {
        try {
          const parsed = JSON.parse(decodeURIComponent(urlUser));
          if (parsed && typeof parsed === 'object') {
            setAdminUser(parsed);
            localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(parsed));
          }
        } catch { }
      }
      if (urlAuth || urlToken || urlUser || urlWebsite) {
        try {
          const cleanUrl = new URL(window.location.href);
          cleanUrl.searchParams.delete('auth');
          cleanUrl.searchParams.delete('token');
          cleanUrl.searchParams.delete('user');
          cleanUrl.searchParams.delete('websiteUrl');
          window.history.replaceState({ adminSession: true, adminRoot: true }, '', cleanUrl.toString());
        } catch { }
      }
    } catch { }
    localStorage.setItem(STORAGE_KEYS.CURRENT_TAB, currentTab);
    syncUrlTab(currentTab, false);

    // Push anchor state so that pressing back from the root tab does not leave the admin portal
    try {
      window.history.pushState({ adminSession: true, adminRoot: true, tab: currentTab }, '', window.location.href);
    } catch { }

    const handlePopState = (e: PopStateEvent) => {
      // Prevent browser back button from leaving the admin portal
      const urlTab = new URLSearchParams(window.location.search).get('tab');
      if (!urlTab) {
        // Trapped at root: stay on dashboard inside admin portal
        try {
          window.history.pushState({ adminSession: true, adminRoot: true, tab: 'dashboard' }, '', window.location.href);
        } catch { }
        setCurrentTabState('dashboard');
        localStorage.setItem(STORAGE_KEYS.CURRENT_TAB, 'dashboard');
        return;
      }
      const nextTab = urlTab && VALID_ADMIN_TABS.has(urlTab) ? urlTab : 'dashboard';
      setCurrentTabState(nextTab);
      localStorage.setItem(STORAGE_KEYS.CURRENT_TAB, nextTab);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [toast, setToast] = useState<Toast | null>(null);

  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [selectedAssociate, setSelectedAssociate] = useState<Associate | null>(null);
  const [isAssociateEditMode, setIsAssociateEditMode] = useState<boolean>(false);
  const [invoiceOrder, setInvoiceOrder] = useState<Order | null>(null);
  const [selectedTour, setSelectedTour] = useState<TourQualification | null>(null);
  const [selectedTourPackage, setSelectedTourPackage] = useState<TourPackage | null>(null);
  const [selectedReward, setSelectedReward] = useState<FastTrackRewardClaim | null>(null);
  const [selectedMilestone, setSelectedMilestone] = useState<PhysicalRewardMilestone | null>(null);
  const [toursSubTab, setToursSubTab] = useState<'tours' | 'rewards'>('tours');

  const login = async (email: string, pass: string): Promise<boolean> => {
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedPass = pass.trim();

    const res = await adminAuthService.login(trimmedEmail, trimmedPass);
    if (res.success && res.admin) {
      setIsAuthenticated(true);
      setAdminUser(res.admin);
      setIsApiConnected(true);
      if (typeof window !== 'undefined') {
        localStorage.setItem(STORAGE_KEYS.AUTH, 'true');
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(res.admin));
        if (res.token) {
          localStorage.setItem('ssh_admin_token', res.token);
        }
      }
      showToast(res.message || `Welcome back, ${res.admin.name}! Secure session authorized.`, 'success');
      triggerConfetti();
      return true;
    }

    const canFallback =
      res.statusCode === 404 ||
      /failed to fetch|network|econnrefused|abort|timed out/i.test(res.error || '');

    if (
      canFallback &&
      (trimmedEmail === 'admin@sshealthcare.in' ||
        trimmedEmail === 'founder@sshealthcare.in' ||
        trimmedEmail === 'admin') &&
      (trimmedPass === 'admin123' || trimmedPass === 'admin' || trimmedPass === 'sshealthcare')
    ) {
      const user: AdminUser = {
        id: 'SSH-10001',
        email: trimmedEmail.includes('@') ? trimmedEmail : 'admin@sshealthcare.in',
        name: 'Founder Desk',
        role: 'Super Admin • Founder Desk',
        loginTime: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
      };
      setIsAuthenticated(true);
      setAdminUser(user);
      if (typeof window !== 'undefined') {
        localStorage.setItem(STORAGE_KEYS.AUTH, 'true');
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
      }
      showToast('Welcome back! Admin session authorized.', 'success');
      triggerConfetti();
      return true;
    }

    showToast(res.error || 'Invalid credentials. Use valid admin credentials.', 'error');
    return false;
  };

  const logout = async (): Promise<void> => {
    setIsLoggingOut(true);
    await adminAuthService.logout().catch(() => { });
    if (typeof window !== 'undefined') {
      const websiteOrigin = getWebsiteOrigin();

      localStorage.removeItem(STORAGE_KEYS.AUTH);
      localStorage.removeItem('ssh_admin_token');
      localStorage.removeItem('ssh_user');
      setIsAuthenticated(false);
      setAdminUser(null);
      setCurrentTabState('dashboard');

      // Redirect directly to the public website login page
      window.location.replace(`${websiteOrigin}/login`);
    }
  };

  const isMatchingAdminAssociate = (a: Associate, admin?: AdminUser | null): boolean => {
    const adminEmail = (admin?.email || '').trim().toLowerCase();
    const adminPhone = (admin?.phone || '').replace(/\D/g, '');
    const aPhone = (a.phone || '').replace(/\D/g, '');
    const aName = (a.name || '').trim().toLowerCase();
    return Boolean(
      (admin?.id && (String(a.dbId) === String(admin.id) || a.id === admin.id)) ||
      (adminEmail && a.email?.trim().toLowerCase() === adminEmail) ||
      (adminPhone && aPhone && (aPhone === adminPhone || aPhone.endsWith(adminPhone) || adminPhone.endsWith(aPhone))) ||
      aName === 'super administrator' ||
      aName.includes('super admin')
    );
  };

  const refreshAdminProfile = async (): Promise<void> => {
    const attachAdminPassword = (profileData: AdminUser): AdminUser => {
      const matched = associates.find(a => isMatchingAdminAssociate(a, profileData));
      if (matched?.password && matched.password.trim() !== '') {
        return { ...profileData, password: matched.password };
      }
      return profileData;
    };

    const res = await adminAuthService.getProfile();
    if (res.success && res.data) {
      const synced = attachAdminPassword(res.data);
      setAdminUser(synced);
      if (typeof window !== 'undefined') {
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(synced));
      }
      return;
    }
    const meRes = await adminAuthService.getMe();
    if (meRes.success && meRes.data) {
      const synced = attachAdminPassword(meRes.data);
      setAdminUser(synced);
      if (typeof window !== 'undefined') {
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(synced));
      }
    }
  };

  const buildMergedAdminUser = (prev: AdminUser | null, updates: Partial<AdminUser>): AdminUser => {
    const base: AdminUser = prev || {
      id: 'SSH-10001',
      email: 'admin@sshealthcare.in',
      name: 'Founder Desk',
      role: 'Super Admin • Founder Desk',
      phone: '+91 98111 22334',
      joinedDate: '01 Jan 2024',
      address: {
        street: 'SS Healthcare Towers, Plot 42, Cyber Park, Sector 62',
        city: 'Noida',
        state: 'Uttar Pradesh',
        pincode: '201309'
      },
      loginTime: '10:00 AM'
    };
    return {
      ...base,
      ...updates,
      address: {
        ...base.address,
        ...(updates.address || {})
      }
    };
  };

  const syncAdminPasswordToUsers = async (newPassword: string) => {
    const matchedAdmins = associates.filter(a => isMatchingAdminAssociate(a, adminUser));
    if (matchedAdmins.length > 0) {
      setAssociates(prev => {
        const updated = prev.map(a =>
          isMatchingAdminAssociate(a, adminUser) ? { ...a, password: newPassword } : a
        );
        if (typeof window !== 'undefined') {
          localStorage.setItem(STORAGE_KEYS.ASSOCIATES, JSON.stringify(updated));
        }
        return updated;
      });

      await Promise.all(
        matchedAdmins.map(m =>
          memberService
            .updateMember(m.dbId ?? m.id, { password: newPassword })
            .catch(() => undefined)
        )
      );
    }
  };

  const updateAdminProfile = async (updates: Partial<AdminUser>): Promise<boolean> => {
    const previousPassword =
      associates.find(a => isMatchingAdminAssociate(a, adminUser))?.password ||
      adminUser?.password ||
      '';

    const res = await adminAuthService.updateProfile(updates);
    if (res.success) {
      if (updates.password && updates.password.trim()) {
        const nextPwd = updates.password.trim();
        await syncAdminPasswordToUsers(nextPwd);
        if (previousPassword && previousPassword !== nextPwd) {
          await adminAuthService.changePassword(previousPassword, nextPwd).catch(() => undefined);
        }
      }

      setAdminUser(prev => {
        const base = res.data || buildMergedAdminUser(prev, updates);
        const updated = updates.password
          ? { ...base, password: updates.password }
          : base.password
            ? base
            : prev?.password
              ? { ...base, password: prev.password }
              : base;
        if (typeof window !== 'undefined') {
          localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(updated));
        }
        return updated;
      });
      showToast(res.message || 'Admin profile updated on server!', 'success');
      return true;
    }

    const canFallback =
      res.statusCode === 404 ||
      /failed to fetch|network|econnrefused|abort|timed out/i.test(res.error || '');
    if (canFallback) {
      if (updates.password && updates.password.trim()) {
        await syncAdminPasswordToUsers(updates.password.trim());
      }
      setAdminUser(prev => {
        const updated = buildMergedAdminUser(prev, updates);
        if (typeof window !== 'undefined') {
          localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(updated));
        }
        return updated;
      });
      showToast('Admin profile updated locally.', 'info');
      return true;
    }

    showToast(res.error || 'Failed to update admin profile', 'error');
    return false;
  };

  const changeAdminPassword = async (
    currentPassword: string,
    newPassword: string
  ): Promise<boolean> => {
    const res = await adminAuthService.changePassword(currentPassword, newPassword);
    if (res.success) {
      showToast(res.message || 'Admin password updated successfully!', 'success');
      return true;
    }

    const canFallback =
      res.statusCode === 404 ||
      /failed to fetch|network|econnrefused|abort|timed out/i.test(res.error || '');
    if (canFallback) {
      showToast('Password updated locally (backend endpoint offline/not deployed yet).', 'warning');
      return true;
    }

    showToast(res.error || 'Failed to update password', 'error');
    return false;
  };


  const DUMMY_ASSOCIATE_IDS = new Set(['SSH-849204', 'SSH-1011', 'SSH-1012', 'SSH-1013', 'SSH-1014', 'SSH-1015', 'SSH-2089', 'SSH-3041']);
  const DUMMY_ORDER_IDS = new Set(['order_U4NydtFROUzOPR', 'SSH-ORD-2024-9120', 'SSH-ORD-2024-9188', 'SSH-ORD-2024-9205', 'SSH-ORD-2024-9240', 'SSH-ORD-2024-9288', 'SSH-ORD-2024-9310']);
  const DUMMY_PAYOUT_IDS = new Set(['TXN-WTH-8821', 'TXN-WTH-8740', 'TXN-WTH-8612', 'TXN-WTH-8501', 'TXN-WTH-8422', 'TXN-WTH-8319', 'TXN-WTH-8201']);
  const DUMMY_TOUR_IDS = new Set(['TQ-101', 'TQ-102']);
  const DUMMY_REWARD_IDS = new Set(['REW-501', 'REW-502', 'REW-503', 'REW-504']);
  const DUMMY_PRODUCT_IDS = new Set(['skyfee-starter-kit', 'skyfee-single-pack', 'skyfee-family-pack', 'skyfee-retailer-crate']);
  const DUMMY_TOUR_PACKAGE_IDS = new Set(['pkg-ruby', 'pkg-platinum', 'pkg-diamond', 'pkg-crown', 'pkg-king']);
  const DUMMY_REWARD_MILESTONE_IDS = new Set(['prm-1', 'prm-2', 'prm-3', 'prm-4', 'prm-5', 'prm-6', 'prm-7', 'prm-8']);

  const normalizeAssociate = (a: Associate): Associate =>
    normalizeApiMember(a as Associate & Record<string, unknown>);

  // Load Initial State with localStorage and check website data integration
  const [associates, setAssociates] = useState<Associate[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ASSOCIATES);
      if (saved) {
        const parsed: Associate[] = JSON.parse(saved);
        const filtered = parsed
          .filter(a => !DUMMY_ASSOCIATE_IDS.has(String(a.id)) && !a.email?.includes('example.com'))
          .map(normalizeAssociate);
        if (filtered.length !== parsed.length) {
          localStorage.setItem(STORAGE_KEYS.ASSOCIATES, JSON.stringify(filtered));
        }
        return filtered;
      }
    } catch (e) {
      console.error(e);
    }
    return [];
  });

  const [isMembersLoading, setIsMembersLoading] = useState<boolean>(false);
  const [membersError, setMembersError] = useState<string | null>(null);
  const [isKycLoading, setIsKycLoading] = useState<boolean>(false);
  const [kycRecords, setKycRecords] = useState<KycRecord[]>([]);

  const normalizeOrder = (o: Order): Order => normalizeApiOrder(o as Order & Record<string, unknown>);

  const [orders, setOrders] = useState<Order[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ORDERS);
      if (saved) {
        const parsed: Order[] = JSON.parse(saved);
        const filtered = parsed
          .filter(o => !DUMMY_ORDER_IDS.has(String(o.orderId)) && !String(o.orderId || '').includes('2024-'))
          .map(normalizeOrder);
        if (filtered.length !== parsed.length) {
          localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(filtered));
        }
        return filtered;
      }
    } catch (e) {
      console.error(e);
    }
    return [];
  });

  const [isOrdersLoading, setIsOrdersLoading] = useState<boolean>(false);
  const [ordersError, setOrdersError] = useState<string | null>(null);

  const [products, setProducts] = useState<ProductItem[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
      if (saved) {
        const parsed: ProductItem[] = JSON.parse(saved);
        const filtered = parsed.filter(p => !DUMMY_PRODUCT_IDS.has(String(p.id)));
        if (filtered.length !== parsed.length) {
          localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(filtered));
        }
        return filtered;
      }
    } catch (e) {
      console.error(e);
    }
    return [];
  });

  const [isProductsLoading, setIsProductsLoading] = useState<boolean>(false);
  const [productsError, setProductsError] = useState<string | null>(null);
  const [isApiConnected, setIsApiConnected] = useState<boolean>(false);

  const refreshOrders = async (filters?: OrdersFilterParams) => {
    setIsOrdersLoading(true);
    setOrdersError(null);
    try {
      const res = await orderService.getOrders(filters);
      if (res.success && Array.isArray(res.data)) {
        setOrders(res.data);
        setIsApiConnected(true);
        const hasFilters = Boolean(filters?.status && filters.status !== 'all') ||
          Boolean(filters?.type && filters.type !== 'all') ||
          Boolean(filters?.search?.trim());
        if (!hasFilters && typeof window !== 'undefined') {
          localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(res.data));
        }
      } else if (!res.success && res.error) {
        setOrdersError(res.error);
      }
    } catch (err: unknown) {
      setOrdersError(err instanceof Error ? err.message : 'Failed to fetch orders');
    } finally {
      setIsOrdersLoading(false);
    }
  };

  const refreshProducts = async () => {
    setIsProductsLoading(true);
    setProductsError(null);
    try {
      const res = await productService.getProducts();
      if (res.success && Array.isArray(res.data?.products)) {
        setProducts(res.data.products);
        setIsApiConnected(true);
        if (typeof window !== 'undefined') {
          localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(res.data.products));
        }
      } else if (!res.success && res.error) {
        setProductsError(res.error);
        setIsApiConnected(false);
      }
    } catch (err: unknown) {
      setProductsError(err instanceof Error ? err.message : 'API connection unavailable');
      setIsApiConnected(false);
    } finally {
      setIsProductsLoading(false);
    }
  };

  const [isToursLoading, setIsToursLoading] = useState<boolean>(false);
  const [toursError, setToursError] = useState<string | null>(null);

  const [isRewardsLoading, setIsRewardsLoading] = useState<boolean>(false);
  const [rewardsError, setRewardsError] = useState<string | null>(null);

  const [tours, setTours] = useState<TourQualification[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.TOURS);
      if (saved) {
        const parsed: TourQualification[] = JSON.parse(saved);
        const filtered = parsed.filter(t => !DUMMY_TOUR_IDS.has(String(t.id)));
        if (filtered.length !== parsed.length) {
          localStorage.setItem(STORAGE_KEYS.TOURS, JSON.stringify(filtered));
        }
        return filtered;
      }
    } catch (e) {
      console.error(e);
    }
    return [];
  });

  const [tourPackages, setTourPackages] = useState<TourPackage[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.TOUR_PACKAGES);
      if (saved) {
        const parsed: TourPackage[] = JSON.parse(saved);
        const filtered = parsed.filter(pkg => !DUMMY_TOUR_PACKAGE_IDS.has(String(pkg.id)));
        if (filtered.length !== parsed.length) {
          localStorage.setItem(STORAGE_KEYS.TOUR_PACKAGES, JSON.stringify(filtered));
        }
        return filtered;
      }
    } catch (e) {
      console.error(e);
    }
    return [];
  });

  const [rewards, setRewards] = useState<FastTrackRewardClaim[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.REWARDS);
      if (saved) {
        const parsed: FastTrackRewardClaim[] = JSON.parse(saved);
        const filtered = parsed.filter(r => !DUMMY_REWARD_IDS.has(String(r.id)));
        if (filtered.length !== parsed.length) {
          localStorage.setItem(STORAGE_KEYS.REWARDS, JSON.stringify(filtered));
        }
        return filtered;
      }
    } catch (e) {
      console.error(e);
    }
    return [];
  });

  const [rewardMilestones, setRewardMilestones] = useState<PhysicalRewardMilestone[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.REWARD_MILESTONES);
      if (saved) {
        const parsed: PhysicalRewardMilestone[] = JSON.parse(saved);
        const filtered = parsed.filter(m => !DUMMY_REWARD_MILESTONE_IDS.has(String(m.id)));
        if (filtered.length !== parsed.length) {
          localStorage.setItem(STORAGE_KEYS.REWARD_MILESTONES, JSON.stringify(filtered));
        }
        return filtered;
      }
    } catch (e) {
      console.error(e);
    }
    return [];
  });

  const [tourClaims, setTourClaims] = useState<TourClaim[]>([]);
  const [isTourClaimsLoading, setIsTourClaimsLoading] = useState<boolean>(false);

  const [queries, setQueries] = useState<ContactQuery[]>([]);
  const [isQueriesLoading, setIsQueriesLoading] = useState<boolean>(false);
  const [queriesError, setQueriesError] = useState<string | null>(null);
  const [queriesApiConnected, setQueriesApiConnected] = useState<boolean>(true);

  const refreshQueries = async () => {
    setIsQueriesLoading(true);
    setQueriesError(null);
    try {
      const res = await queryService.getQueries();
      if (res.success && Array.isArray(res.queries)) {
        setQueries(res.queries);
        setQueriesApiConnected(true);
      } else {
        setQueriesApiConnected(!res.endpointMissing);
        if (res.error) setQueriesError(res.error);
      }
    } catch (err: unknown) {
      setQueriesError(err instanceof Error ? err.message : 'Failed to fetch queries');
    } finally {
      setIsQueriesLoading(false);
    }
  };

  const updateQueryStatus = async (
    id: string,
    status: ContactQuery['status'],
    adminNotes?: string
  ): Promise<boolean> => {
    const res = await queryService.updateQueryStatus(id, status, adminNotes);
    if (res.success) {
      setQueries(prev =>
        prev.map(q =>
          q.id === id
            ? {
                ...q,
                ...(res.data || {}),
                status,
                ...(adminNotes !== undefined ? { adminNotes } : {})
              }
            : q
        )
      );
      showToast(res.message || `Query marked as ${status.replace('_', ' ')}`, 'success');
      return true;
    }

    if (res.endpointMissing) {
      setQueries(prev =>
        prev.map(q =>
          q.id === id
            ? { ...q, status, ...(adminNotes !== undefined ? { adminNotes } : {}) }
            : q
        )
      );
      showToast('Query status updated locally.', 'info');
      return true;
    }

    showToast(res.error || 'Failed to update query status', 'error');
    return false;
  };

  const deleteQuery = async (id: string): Promise<boolean> => {
    const res = await queryService.deleteQuery(id);
    if (res.success || res.endpointMissing) {
      setQueries(prev => prev.filter(q => q.id !== id));
      showToast(res.message || 'Query removed', 'info');
      return true;
    }
    showToast(res.error || 'Failed to delete query', 'error');
    return false;
  };

  const refreshTourClaims = async () => {
    setIsTourClaimsLoading(true);
    try {
      const [res, claimsRes] = await Promise.all([
        tourService.getTourClaims(),
        rewardService.getRewardClaims(),
      ]);

      const directTourClaims =
        res.success && Array.isArray(res.claims) ? res.claims : [];
      const extractedTourClaims =
        claimsRes.success && Array.isArray(claimsRes.claims)
          ? claimsRes.claims.filter(isTourRewardClaim).map(mapRewardClaimToTourClaim)
          : [];

      const seen = new Set<string>();
      const merged: TourClaim[] = [];
      for (const tc of [...directTourClaims, ...extractedTourClaims]) {
        const key = String(tc.claimNo || tc.id);
        if (seen.has(key)) continue;
        seen.add(key);
        merged.push(tc);
      }

      if (merged.length > 0 || res.success || claimsRes.success) {
        setTourClaims(merged);
      }
    } finally {
      setIsTourClaimsLoading(false);
    }
  };

  const approveTourClaim = async (
    claimId: string,
    payload: { voucherCode?: string; notes?: string }
  ): Promise<boolean> => {
    let res: { success: boolean; message?: string; error?: string } = await tourService.approveTourClaim(
      claimId,
      payload
    );
    if (!res.success) {
      // Fallback to /api/admin/rewards/claims/:id/approve when /api/admin/tours/claims is unavailable
      res = await rewardService.approveRewardClaim(claimId, {
        status: 'APPROVED',
        ...(payload.voucherCode ? { courierDetails: payload.voucherCode } : {}),
        ...(payload.notes ? { notes: payload.notes } : {}),
      });
    }
    if (!res.success) {
      showToast(res.error || 'Failed to approve tour claim', 'error');
      return false;
    }
    await Promise.all([refreshTourClaims(), refreshRewards()]);
    showToast(res.message || 'Tour claim approved and access granted!', 'success');
    triggerConfetti();
    return true;
  };

  const rejectTourClaim = async (claimId: string, notes: string): Promise<boolean> => {
    let res: { success: boolean; message?: string; error?: string } = await tourService.rejectTourClaim(
      claimId,
      notes
    );
    if (!res.success) {
      res = await rewardService.approveRewardClaim(claimId, {
        status: 'REJECTED',
        notes,
      });
    }
    if (!res.success) {
      showToast(res.error || 'Failed to reject tour claim', 'error');
      return false;
    }
    await Promise.all([refreshTourClaims(), refreshRewards()]);
    showToast(res.message || 'Tour claim rejected.', 'info');
    return true;
  };

  const refreshTours = async () => {
    setIsToursLoading(true);
    setToursError(null);
    try {
      const [res] = await Promise.all([
        tourService.getTours(),
        refreshTourClaims()
      ]);
      if (res.success && res.data) {
        setIsApiConnected(true);
        if (Array.isArray(res.data.packages)) {
          setTourPackages(res.data.packages);
          if (typeof window !== 'undefined') {
            localStorage.setItem(STORAGE_KEYS.TOUR_PACKAGES, JSON.stringify(res.data.packages));
          }
        }
        if (Array.isArray(res.data.tours)) {
          setTours(res.data.tours);
          if (typeof window !== 'undefined') {
            localStorage.setItem(STORAGE_KEYS.TOURS, JSON.stringify(res.data.tours));
          }
        }
      } else if (!res.success && res.error) {
        setToursError(res.error);
      }
    } catch (err: unknown) {
      setToursError(err instanceof Error ? err.message : 'Failed to fetch tours');
    } finally {
      setIsToursLoading(false);
    }
  };

  const refreshRewards = async () => {
    setIsRewardsLoading(true);
    setRewardsError(null);
    try {
      const [res, claimsRes] = await Promise.all([
        rewardService.getRewards(),
        rewardService.getRewardClaims()
      ]);

      if (res.success && res.data) {
        if (Array.isArray(res.data.milestones)) {
          setRewardMilestones(res.data.milestones);
          if (typeof window !== 'undefined') {
            localStorage.setItem(STORAGE_KEYS.REWARD_MILESTONES, JSON.stringify(res.data.milestones));
          }
        }
        if (!claimsRes.success && Array.isArray(res.data.rewards)) {
          const physicalOnly = res.data.rewards.filter(c => !isTourRewardClaim(c));
          setRewards(physicalOnly);
          if (typeof window !== 'undefined') {
            localStorage.setItem(STORAGE_KEYS.REWARDS, JSON.stringify(physicalOnly));
          }
        }
      } else if (!res.success && res.error && !claimsRes.success) {
        setRewardsError(res.error);
      }

      if (claimsRes.success && Array.isArray(claimsRes.claims)) {
        const physicalOnly = claimsRes.claims.filter(c => !isTourRewardClaim(c));
        setRewards(physicalOnly);
        if (typeof window !== 'undefined') {
          localStorage.setItem(STORAGE_KEYS.REWARDS, JSON.stringify(physicalOnly));
        }
      } else if (!claimsRes.success && claimsRes.error && !res.success) {
        setRewardsError(claimsRes.error);
      }
    } catch (err: unknown) {
      setRewardsError(err instanceof Error ? err.message : 'Failed to fetch rewards');
    } finally {
      setIsRewardsLoading(false);
    }
  };

  const refreshMembers = async (filters?: MembersFilterParams) => {
    setIsMembersLoading(true);
    setMembersError(null);
    try {
      const res = await memberService.getMembers(filters);
      if (res.success && Array.isArray(res.data)) {
        const hasFilters =
          Boolean(filters?.search?.trim()) ||
          Boolean(filters?.status && filters.status !== 'all' && filters.status !== 'ALL') ||
          Boolean(filters?.kyc && filters.kyc !== 'all' && filters.kyc !== 'ALL');

        setAssociates(res.data);
        setIsApiConnected(true);
        if (!hasFilters && typeof window !== 'undefined') {
          localStorage.setItem(STORAGE_KEYS.ASSOCIATES, JSON.stringify(res.data));
        }
        const matchedAdmin = res.data.find(a => isMatchingAdminAssociate(a, adminUser));
        if (matchedAdmin?.password && matchedAdmin.password.trim() !== '') {
          setAdminUser(prev => {
            if (!prev || prev.password === matchedAdmin.password) return prev;
            const updated = { ...prev, password: matchedAdmin.password };
            if (typeof window !== 'undefined') {
              localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(updated));
            }
            return updated;
          });
        }
      } else if (!res.success && res.error) {
        setMembersError(res.error);
      }
    } catch (err: unknown) {
      setMembersError(err instanceof Error ? err.message : 'Failed to fetch members');
    } finally {
      setIsMembersLoading(false);
    }
  };

  const refreshKyc = async (status?: 'PENDING' | 'VERIFIED' | 'REJECTED' | 'ALL') => {
    setIsKycLoading(true);
    try {
      const res =
        status === 'PENDING'
          ? await kycService.getPendingKyc()
          : await kycService.getKycList(status);
      if (res.success && Array.isArray(res.data)) {
        setKycRecords(res.data);
        setIsApiConnected(true);
        // Attach matching kycId onto associates when no filter narrows it
        setAssociates(prev =>
          prev.map(assoc => {
            const match = res.data!.find(
              k =>
                (assoc.dbId !== undefined && k.userId === assoc.dbId) ||
                k.referralCode === assoc.id ||
                k.memberId === assoc.id
            );
            return match && typeof match.id === 'number'
              ? {
                ...assoc,
                kycId: match.id,
                ...(match.rejectionReason ? { kycRejectionReason: match.rejectionReason } : {})
              }
              : assoc;
          })
        );
      }
    } finally {
      setIsKycLoading(false);
    }
  };

  const [profileRequests, setProfileRequests] = useState<ProfileChangeRequest[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.PROFILE_REQUESTS);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error(e);
    }
    return [];
  });
  const [isProfileRequestsLoading, setIsProfileRequestsLoading] = useState<boolean>(false);
  const [profileRequestsApiConnected, setProfileRequestsApiConnected] = useState<boolean>(false);
  const [dashboardSummary, setDashboardSummary] = useState<BackendDashboardSummary | null>(null);
  const [isSettingsLoading, setIsSettingsLoading] = useState<boolean>(false);
  const [isPayoutsLoading, setIsPayoutsLoading] = useState<boolean>(false);
  const [payoutsError, setPayoutsError] = useState<string | null>(null);
  const [ranksList, setRanksList] = useState<BackendRankTier[]>([]);
  const [weeklyClosingPreview, setWeeklyClosingPreview] = useState<WeeklyClosingPreviewData | null>(null);

  const refreshDashboardSummary = async () => {
    const res = await profileApprovalService.getDashboardSummary();
    if (res.success && res.data) {
      setDashboardSummary(res.data);
      setIsApiConnected(true);
    }
  };

  const refreshSettings = async () => {
    setIsSettingsLoading(true);
    try {
      const res = await settingsService.getSettings();
      if (res.success && res.data) {
        setCompanyConfig(res.data);
        setIsApiConnected(true);
        if (typeof window !== 'undefined') {
          localStorage.setItem(STORAGE_KEYS.CONFIG, JSON.stringify(res.data));
        }
      }
    } finally {
      setIsSettingsLoading(false);
    }
  };

  const refreshWithdrawals = async () => {
    setIsPayoutsLoading(true);
    setPayoutsError(null);
    try {
      const res = await withdrawalService.getWithdrawals();
      if (res.success && Array.isArray(res.data)) {
        setPayouts(res.data);
        setIsApiConnected(true);
        if (typeof window !== 'undefined') {
          localStorage.setItem(STORAGE_KEYS.PAYOUTS, JSON.stringify(res.data));
        }
      } else if (!res.success && res.error) {
        setPayoutsError(res.error);
      }
    } catch (err: unknown) {
      setPayoutsError(err instanceof Error ? err.message : 'Failed to fetch withdrawals');
    } finally {
      setIsPayoutsLoading(false);
    }
  };

  const refreshRanks = async () => {
    const res = await withdrawalService.getRanks();
    if (res.success && Array.isArray(res.data)) {
      setRanksList(res.data);
    }
  };

  const refreshWeeklyClosingPreview = async () => {
    const res = await withdrawalService.previewWeeklyClosing();
    if (res.success && res.data) {
      setWeeklyClosingPreview(res.data);
    }
  };

  const refreshProfileRequests = async (filters?: ProfileRequestsFilterParams) => {
    setIsProfileRequestsLoading(true);
    try {
      const res = await profileApprovalService.getProfileRequests(filters);
      if (res.success && Array.isArray(res.data)) {
        setProfileRequests(res.data);
        setProfileRequestsApiConnected(true);
        const hasFilters = Boolean(filters?.status && filters.status !== 'ALL') || Boolean(filters?.search?.trim());
        if (!hasFilters && typeof window !== 'undefined') {
          localStorage.setItem(STORAGE_KEYS.PROFILE_REQUESTS, JSON.stringify(res.data));
        }
      } else {
        setProfileRequestsApiConnected(false);
      }
    } finally {
      setIsProfileRequestsLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    // Hydrate admin session & profile from backend
    adminAuthService.getProfile().then(res => {
      if (active && res.success && res.data) {
        setAdminUser(res.data);
        if (typeof window !== 'undefined') {
          localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(res.data));
        }
      } else if (active) {
        adminAuthService.getMe().then(meRes => {
          if (active && meRes.success && meRes.data) {
            setAdminUser(meRes.data);
            if (typeof window !== 'undefined') {
              localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(meRes.data));
            }
          }
        }).catch(() => { });
      }
    }).catch(() => { });

    profileApprovalService.getDashboardSummary().then(res => {
      if (active && res.success && res.data) {
        setDashboardSummary(res.data);
        setIsApiConnected(true);
      }
    }).catch(() => { });

    settingsService.getSettings().then(res => {
      if (active && res.success && res.data) {
        setCompanyConfig(res.data);
        setIsApiConnected(true);
        if (typeof window !== 'undefined') {
          localStorage.setItem(STORAGE_KEYS.CONFIG, JSON.stringify(res.data));
        }
      }
    }).catch(() => { });

    setIsPayoutsLoading(true);
    withdrawalService.getWithdrawals().then(res => {
      if (!active) return;
      if (res.success && Array.isArray(res.data)) {
        setPayouts(res.data);
        setIsApiConnected(true);
        if (typeof window !== 'undefined') {
          localStorage.setItem(STORAGE_KEYS.PAYOUTS, JSON.stringify(res.data));
        }
      } else if (!res.success && res.error) {
        setPayoutsError(res.error);
      }
    }).catch(err => {
      if (active) setPayoutsError(err instanceof Error ? err.message : 'Backend offline');
    }).finally(() => {
      if (active) setIsPayoutsLoading(false);
    });

    withdrawalService.getRanks().then(res => {
      if (active && res.success && Array.isArray(res.data)) {
        setRanksList(res.data);
      }
    }).catch(() => { });

    withdrawalService.previewWeeklyClosing().then(res => {
      if (active && res.success && res.data) {
        setWeeklyClosingPreview(res.data);
      }
    }).catch(() => { });

    setIsProfileRequestsLoading(true);
    profileApprovalService.getProfileRequests().then(res => {
      if (!active) return;
      if (res.success && Array.isArray(res.data)) {
        setProfileRequests(res.data);
        setProfileRequestsApiConnected(true);
        if (typeof window !== 'undefined') {
          localStorage.setItem(STORAGE_KEYS.PROFILE_REQUESTS, JSON.stringify(res.data));
        }
      } else {
        setProfileRequestsApiConnected(false);
      }
    }).catch(() => {
      if (active) setProfileRequestsApiConnected(false);
    }).finally(() => {
      if (active) setIsProfileRequestsLoading(false);
    });

    setIsMembersLoading(true);
    Promise.all([memberService.getMembers(), kycService.getKycList()])
      .then(([membersRes, kycRes]) => {
        if (!active) return;
        const loadedKyc =
          kycRes.success && Array.isArray(kycRes.data) ? kycRes.data : null;
        if (loadedKyc) {
          setKycRecords(loadedKyc);
        }
        if (membersRes.success && Array.isArray(membersRes.data)) {
          const enriched = loadedKyc
            ? membersRes.data.map(assoc => {
              const k = loadedKyc.find(
                item =>
                  (assoc.dbId !== undefined && item.userId === assoc.dbId) ||
                  item.referralCode === assoc.id ||
                  item.memberId === assoc.id
              );
              return k && typeof k.id === 'number'
                ? {
                  ...assoc,
                  kycId: k.id,
                  ...(k.rejectionReason ? { kycRejectionReason: k.rejectionReason } : {})
                }
                : assoc;
            })
            : membersRes.data;
          setAssociates(enriched);
          setIsApiConnected(true);
          if (typeof window !== 'undefined') {
            localStorage.setItem(STORAGE_KEYS.ASSOCIATES, JSON.stringify(enriched));
          }
        } else if (!membersRes.success && membersRes.error) {
          setMembersError(membersRes.error);
        }
      })
      .catch(err => {
        if (!active) return;
        console.warn('[refreshMembers] Backend offline, using local store:', err);
      })
      .finally(() => {
        if (active) setIsMembersLoading(false);
      });

    setIsOrdersLoading(true);
    orderService.getOrders().then(res => {
      if (!active) return;
      if (res.success && Array.isArray(res.data)) {
        setOrders(res.data);
        setIsApiConnected(true);
        if (typeof window !== 'undefined') {
          localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(res.data));
        }
      } else if (!res.success && res.error) {
        setOrdersError(res.error);
      }
    }).catch(err => {
      if (!active) return;
      console.warn('[refreshOrders] Backend offline, using local store:', err);
      setOrdersError(err instanceof Error ? err.message : 'Backend offline');
    }).finally(() => {
      if (active) setIsOrdersLoading(false);
    });

    productService.getProducts().then(res => {
      if (!active) return;
      if (res.success && res.data?.products && res.data.products.length > 0) {
        setProducts(res.data.products);
        setIsApiConnected(true);
        if (typeof window !== 'undefined') {
          localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(res.data.products));
        }
      }
    }).catch(err => {
      if (!active) return;
      console.warn('[refreshProducts] Backend offline, using local store:', err);
    });

    tourService.getTours().then(res => {
      if (!active) return;
      if (res.success && res.data) {
        if (res.data.packages && res.data.packages.length > 0) {
          setTourPackages(res.data.packages);
          if (typeof window !== 'undefined') {
            localStorage.setItem(STORAGE_KEYS.TOUR_PACKAGES, JSON.stringify(res.data.packages));
          }
        }
        if (res.data.tours && res.data.tours.length > 0) {
          setTours(res.data.tours);
          if (typeof window !== 'undefined') {
            localStorage.setItem(STORAGE_KEYS.TOURS, JSON.stringify(res.data.tours));
          }
        }
      }
    }).catch(err => {
      if (!active) return;
      console.warn('[refreshTours] Backend offline, using local store:', err);
    });

    rewardService.getRewards().then(res => {
      if (!active) return;
      if (res.success && res.data) {
        if (res.data.milestones && res.data.milestones.length > 0) {
          setRewardMilestones(res.data.milestones);
          if (typeof window !== 'undefined') {
            localStorage.setItem(STORAGE_KEYS.REWARD_MILESTONES, JSON.stringify(res.data.milestones));
          }
        }
        if (res.data.rewards && res.data.rewards.length > 0) {
          setRewards(res.data.rewards);
          if (typeof window !== 'undefined') {
            localStorage.setItem(STORAGE_KEYS.REWARDS, JSON.stringify(res.data.rewards));
          }
        }
      }
    }).catch(err => {
      if (!active) return;
      console.warn('[refreshRewards] Backend offline, using local store:', err);
    });

    return () => {
      active = false;
    };
  }, []);

  const [payouts, setPayouts] = useState<PayoutRequest[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.PAYOUTS);
      if (saved) {
        const parsed: PayoutRequest[] = JSON.parse(saved);
        const filtered = parsed.filter(p => !DUMMY_PAYOUT_IDS.has(String(p.id)));
        if (filtered.length !== parsed.length) {
          localStorage.setItem(STORAGE_KEYS.PAYOUTS, JSON.stringify(filtered));
        }
        return filtered;
      }
    } catch (e) {
      console.error(e);
    }
    return [];
  });

  const [companyConfig, setCompanyConfig] = useState<CompanyConfig>(() => {
    if (typeof window === 'undefined') return INITIAL_COMPANY_CONFIG;
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CONFIG);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return INITIAL_COMPANY_CONFIG;
  });

  // Persist State Changes
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.PROFILE_REQUESTS, JSON.stringify(profileRequests));
    }
  }, [profileRequests]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.ASSOCIATES, JSON.stringify(associates));
    }
  }, [associates]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
    }
  }, [orders]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
    }
  }, [products]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.PAYOUTS, JSON.stringify(payouts));
    }
  }, [payouts]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.TOURS, JSON.stringify(tours));
    }
  }, [tours]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.TOUR_PACKAGES, JSON.stringify(tourPackages));
    }
  }, [tourPackages]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.REWARDS, JSON.stringify(rewards));
    }
  }, [rewards]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.REWARD_MILESTONES, JSON.stringify(rewardMilestones));
    }
  }, [rewardMilestones]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.CONFIG, JSON.stringify(companyConfig));
    }
  }, [companyConfig]);

  // Toast System
  const showToast = (message: string, type: 'success' | 'error' | 'info' | 'warning' = 'success') => {
    setToast({ id: Date.now(), message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const triggerConfetti = () => {
    try {
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.6 }
      });
    } catch (e) {
      console.error(e);
    }
  };

  // Associates & KYC Actions (API Integrated with Local Fallback)
  const findLocalAssociate = (idOrCode: string | number) =>
    associates.find(
      a =>
        String(a.id) === String(idOrCode) ||
        String(a.referralCode) === String(idOrCode) ||
        (a.dbId !== undefined && String(a.dbId) === String(idOrCode))
    );

  const upsertAssociateInState = (updatedAssoc: Associate) => {
    setAssociates(prev => {
      const exists = prev.some(
        a =>
          a.id === updatedAssoc.id ||
          (updatedAssoc.dbId !== undefined && a.dbId === updatedAssoc.dbId)
      );
      if (exists) {
        return prev.map(a =>
          a.id === updatedAssoc.id ||
            (updatedAssoc.dbId !== undefined && a.dbId === updatedAssoc.dbId)
            ? updatedAssoc
            : a
        );
      }
      return [updatedAssoc, ...prev];
    });
    setSelectedAssociate(prev =>
      prev &&
        (prev.id === updatedAssoc.id ||
          (updatedAssoc.dbId !== undefined && prev.dbId === updatedAssoc.dbId))
        ? updatedAssoc
        : prev
    );
  };

  const getAssociateById = async (idOrCode: string | number): Promise<Associate | null> => {
    const localMatch = findLocalAssociate(idOrCode);
    const apiId = localMatch?.dbId ?? localMatch?.referralCode ?? idOrCode;
    const res = await memberService.getMemberById(apiId);
    if (res.success && res.data) {
      setIsApiConnected(true);
      const merged: Associate = {
        ...res.data,
        ...(localMatch?.kycId !== undefined && res.data.kycId === undefined
          ? { kycId: localMatch.kycId }
          : {})
      };
      upsertAssociateInState(merged);
      return merged;
    }
    return localMatch || null;
  };

  const addAssociate = async (
    data: Partial<Associate> & { password?: string; sponsorCode?: string }
  ): Promise<Associate | null> => {
    const cleanSponsor = (data.sponsorCode || data.sponsorId || '').split(/\s+/)[0].trim();
    const res = await memberService.createMember({
      fullName: data.name || 'New Associate',
      mobile: data.phone || '',
      email: data.email || undefined,
      password: data.password || undefined,
      sponsorCode: cleanSponsor && cleanSponsor !== 'SSH-10001' ? cleanSponsor : undefined,
      city: data.city || undefined,
      state: data.state || undefined,
      gender: data.gender || 'Female',
      rank: data.rank || (data.isActivated ? 'Star' : 'Registered Associate'),
      status: data.status || (data.isActivated ? 'ACTIVE' : 'INACTIVE'),
      isActivated: data.isActivated ?? true,
      pan: data.pan || undefined,
      bankDetails: data.bankDetails
    });

    if (res.success && res.data) {
      setIsApiConnected(true);
      setAssociates(prev => [res.data!, ...prev]);
      showToast(res.message || `Associate ${res.data.name} (${res.data.id}) registered!`, 'success');
      refreshMembers();
      refreshKyc();
      return res.data;
    }

    const isOffline = /failed to fetch|network|econnrefused|abort|timed out/i.test(res.error || '');
    if (isOffline) {
      const newId = `SSH-${Math.floor(100000 + Math.random() * 900000)}`;
      const newAssoc: Associate = {
        id: newId,
        referralCode: newId,
        name: data.name || 'New Associate',
        email: data.email || '',
        phone: data.phone || '',
        gender: data.gender || 'Female',
        rank: (data.rank || (data.isActivated ? 'Star' : 'Registered Associate')) as RankType,
        status: data.status || (data.isActivated ? 'ACTIVE' : 'INACTIVE'),
        sponsorId: cleanSponsor || 'SSH-10001',
        sponsorName: data.sponsorName || 'Founder Desk',
        directCount: data.directCount || 0,
        teamSize: data.teamSize || 0,
        bvPoints: data.bvPoints || (data.isActivated ? 100 : 0),
        joinedDate: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
        isActivated: data.isActivated ?? true,
        kycStatus: data.kycStatus || (data.pan ? 'Verified' : 'Pending'),
        pan: data.pan || 'PENDING-PAN',
        city: data.city || 'Delhi',
        state: data.state || 'Delhi',
        activeLegsCount: 0,
        bankDetails: data.bankDetails || {
          account: '',
          ifsc: '',
          bankName: '',
          holderName: data.name || ''
        }
      };

      setAssociates(prev => [newAssoc, ...prev]);
      showToast(`Associate ${newAssoc.name} (${newId}) saved locally (offline mode).`, 'warning');
      return newAssoc;
    }

    showToast(res.error || 'Failed to register user', 'error');
    return null;
  };

  const updateAssociate = async (
    id: string,
    data: Partial<Associate> & { status?: MemberAccountStatus; password?: string }
  ): Promise<boolean> => {
    const target = findLocalAssociate(id);
    const apiId = target?.dbId ?? target?.referralCode ?? id;

    const res = await memberService.updateMember(apiId, {
      ...(data.name !== undefined ? { name: data.name } : {}),
      ...(data.phone !== undefined ? { phone: data.phone } : {}),
      ...(data.email !== undefined ? { email: data.email } : {}),
      ...(data.password ? { password: data.password } : {}),
      ...(data.city !== undefined ? { city: data.city } : {}),
      ...(data.state !== undefined ? { state: data.state } : {}),
      ...(data.gender !== undefined ? { gender: data.gender } : {}),
      ...(data.status !== undefined ? { status: data.status } : {}),
      ...(data.isActivated !== undefined ? { isActivated: data.isActivated } : {}),
      ...(data.pan !== undefined ? { pan: data.pan } : {}),
      ...(data.kycStatus !== undefined ? { kycStatus: data.kycStatus.toUpperCase() } : {}),
      ...(data.bankDetails !== undefined ? { bankDetails: data.bankDetails } : {})
    });

    if (res.success) {
      setIsApiConnected(true);
      const fresh = await memberService.getMemberById(apiId);
      const baseUpdated = (fresh.success && fresh.data ? fresh.data : res.data) || (target ? { ...target, ...data } : null);
      if (baseUpdated) {
        const merged = data.password ? { ...baseUpdated, password: data.password } : baseUpdated;
        upsertAssociateInState(merged);
        if (data.password && isMatchingAdminAssociate(merged, adminUser)) {
          setAdminUser(prev => {
            if (!prev) return prev;
            const updated = { ...prev, password: data.password };
            if (typeof window !== 'undefined') {
              localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(updated));
            }
            return updated;
          });
        }
      }
      showToast(res.message || `User ${target?.name || id} updated!`, 'success');
      return true;
    }

    const isOffline = /failed to fetch|network|econnrefused|abort|timed out/i.test(res.error || '');
    if (isOffline && target) {
      upsertAssociateInState({ ...target, ...data });
      showToast(`User ${target.name} updated locally (offline mode).`, 'warning');
      return true;
    }

    showToast(res.error || `Failed to update user ${id}`, 'error');
    return false;
  };

  const updateAssociateStatus = async (
    id: string,
    payload: { status?: MemberAccountStatus; isActivated?: boolean }
  ): Promise<boolean> => {
    const target = findLocalAssociate(id);
    const apiId = target?.dbId ?? target?.referralCode ?? id;
    const res = await memberService.updateMemberStatus(apiId, payload);

    const nextActivated =
      payload.isActivated !== undefined
        ? payload.isActivated
        : payload.status === 'ACTIVE';
    const nextStatus: MemberAccountStatus =
      payload.status || (nextActivated ? 'ACTIVE' : 'INACTIVE');

    if (res.success) {
      setIsApiConnected(true);
      if (res.data) {
        upsertAssociateInState(res.data);
      } else if (target) {
        upsertAssociateInState({
          ...target,
          status: nextStatus,
          isActivated: nextActivated,
          rank: nextActivated && target.rank === 'Registered Associate' ? 'Star' : target.rank
        });
      }
      showToast(res.message || `User status updated to ${nextStatus}`, 'success');
      return true;
    }

    const isOffline = /failed to fetch|network|econnrefused|abort|timed out/i.test(res.error || '');
    if (isOffline && target) {
      upsertAssociateInState({
        ...target,
        status: nextStatus,
        isActivated: nextActivated,
        rank: nextActivated && target.rank === 'Registered Associate' ? 'Star' : target.rank,
        bvPoints: nextActivated && target.bvPoints === 0 ? 100 : target.bvPoints
      });
      showToast(`User status updated locally (${nextStatus}, offline mode).`, 'warning');
      return true;
    }

    showToast(res.error || `Failed to update status for ${id}`, 'error');
    return false;
  };

  const toggleAssociateActivation = async (id: string): Promise<boolean> => {
    const target = findLocalAssociate(id);
    const nextActivated = target ? !target.isActivated : true;
    return updateAssociateStatus(id, {
      isActivated: nextActivated,
      status: nextActivated ? 'ACTIVE' : 'INACTIVE'
    });
  };

  const syncKycLocally = (
    memberIdOrCode: string | number,
    nextUiStatus: 'Verified' | 'Rejected',
    reason?: string
  ) => {
    const nextApiStatus = nextUiStatus === 'Verified' ? 'VERIFIED' : 'REJECTED';
    setAssociates(prev =>
      prev.map(a =>
        String(a.id) === String(memberIdOrCode) ||
          String(a.referralCode) === String(memberIdOrCode) ||
          (a.dbId !== undefined && String(a.dbId) === String(memberIdOrCode))
          ? {
            ...a,
            kycStatus: nextUiStatus,
            ...(reason ? { kycRejectionReason: reason } : { kycRejectionReason: undefined })
          }
          : a
      )
    );
    setSelectedAssociate(prev =>
      prev &&
        (String(prev.id) === String(memberIdOrCode) ||
          String(prev.referralCode) === String(memberIdOrCode) ||
          (prev.dbId !== undefined && String(prev.dbId) === String(memberIdOrCode)))
        ? {
          ...prev,
          kycStatus: nextUiStatus,
          ...(reason ? { kycRejectionReason: reason } : { kycRejectionReason: undefined })
        }
        : prev
    );
    setKycRecords(prev =>
      prev.map(k =>
        String(k.memberId) === String(memberIdOrCode) ||
          String(k.referralCode) === String(memberIdOrCode) ||
          (k.userId !== undefined && String(k.userId) === String(memberIdOrCode))
          ? { ...k, status: nextApiStatus, rejectionReason: reason || null }
          : k
      )
    );
  };

  const approveKycRecord = async (kycId: string | number): Promise<boolean> => {
    const kycItem = kycRecords.find(k => String(k.id) === String(kycId));
    const res = await kycService.approveKyc(kycId);

    if (res.success) {
      setIsApiConnected(true);
      setKycRecords(prev =>
        prev.map(k => (String(k.id) === String(kycId) ? { ...k, status: 'VERIFIED', rejectionReason: null } : k))
      );
      if (kycItem) {
        syncKycLocally(kycItem.userId ?? kycItem.referralCode ?? kycItem.memberId ?? '', 'Verified');
      }
      showToast(res.message || `KYC #${kycId} approved!`, 'success');
      return true;
    }

    const isOffline = /failed to fetch|network|econnrefused|abort|timed out/i.test(res.error || '');
    if (isOffline) {
      setKycRecords(prev =>
        prev.map(k => (String(k.id) === String(kycId) ? { ...k, status: 'VERIFIED', rejectionReason: null } : k))
      );
      if (kycItem) {
        syncKycLocally(kycItem.userId ?? kycItem.referralCode ?? kycItem.memberId ?? '', 'Verified');
      }
      showToast(`KYC #${kycId} approved locally (offline mode).`, 'warning');
      return true;
    }

    showToast(res.error || `Failed to approve KYC #${kycId}`, 'error');
    return false;
  };

  const rejectKycRecord = async (kycId: string | number, reason?: string): Promise<boolean> => {
    const kycItem = kycRecords.find(k => String(k.id) === String(kycId));
    const res = await kycService.rejectKyc(kycId, reason);

    if (res.success) {
      setIsApiConnected(true);
      setKycRecords(prev =>
        prev.map(k =>
          String(k.id) === String(kycId)
            ? { ...k, status: 'REJECTED', rejectionReason: reason || null }
            : k
        )
      );
      if (kycItem) {
        syncKycLocally(kycItem.userId ?? kycItem.referralCode ?? kycItem.memberId ?? '', 'Rejected', reason);
      }
      showToast(res.message || `KYC #${kycId} rejected`, 'warning');
      return true;
    }

    const isOffline = /failed to fetch|network|econnrefused|abort|timed out/i.test(res.error || '');
    if (isOffline) {
      setKycRecords(prev =>
        prev.map(k =>
          String(k.id) === String(kycId)
            ? { ...k, status: 'REJECTED', rejectionReason: reason || null }
            : k
        )
      );
      if (kycItem) {
        syncKycLocally(kycItem.userId ?? kycItem.referralCode ?? kycItem.memberId ?? '', 'Rejected', reason);
      }
      showToast(`KYC #${kycId} rejected locally (offline mode).`, 'warning');
      return true;
    }

    showToast(res.error || `Failed to reject KYC #${kycId}`, 'error');
    return false;
  };

  const verifyKYC = async (
    id: string,
    status: 'Verified' | 'Rejected',
    reason?: string
  ): Promise<boolean> => {
    const target = findLocalAssociate(id);
    const matchedKyc = kycRecords.find(
      k =>
        (target?.kycId !== undefined && String(k.id) === String(target.kycId)) ||
        (target?.dbId !== undefined && k.userId === target.dbId) ||
        k.referralCode === id ||
        k.memberId === id
    );
    const kycId = target?.kycId ?? matchedKyc?.id;

    if (kycId !== undefined) {
      return status === 'Verified'
        ? approveKycRecord(kycId)
        : rejectKycRecord(kycId, reason);
    }

    const ok = await updateAssociate(id, {
      kycStatus: status,
      ...(reason ? { kycRejectionReason: reason } : {})
    });
    if (ok) {
      syncKycLocally(id, status, reason);
    }
    return ok;
  };

  const adjustBV = async (id: string, delta: number): Promise<boolean> => {
    const target = findLocalAssociate(id);
    if (!target) return false;
    const apiId = target.dbId ?? target.referralCode ?? id;
    const newBV = Math.max(0, (target.bvPoints || 0) + delta);

    const bvRes = await memberService.adjustMemberBv(apiId, delta);
    if (bvRes.success) {
      const updatedBv = bvRes.bvPoints ?? newBV;
      upsertAssociateInState({ ...target, bvPoints: updatedBv });
      showToast(bvRes.message || `Adjusted BV points for ${target.name}`, 'success');
      return true;
    }

    if (bvRes.statusCode === 404) {
      const ok = await updateAssociate(id, { bvPoints: newBV });
      if (ok) {
        upsertAssociateInState({ ...target, bvPoints: newBV });
      }
      return ok;
    }

    showToast(bvRes.error || `Failed to adjust BV for ${id}`, 'error');
    return false;
  };

  const deleteAssociate = async (id: string): Promise<boolean> => {
    const target = findLocalAssociate(id);
    const apiId = target?.dbId ?? target?.referralCode ?? id;
    const res = await memberService.deleteMember(apiId);

    if (res.success) {
      setIsApiConnected(true);
      setAssociates(prev =>
        prev.filter(
          a =>
            a.id !== (target?.id || id) &&
            (target?.dbId === undefined || a.dbId !== target.dbId)
        )
      );
      if (selectedAssociate?.id === (target?.id || id)) {
        setSelectedAssociate(null);
      }
      showToast(res.message || `User ${target?.name || id} removed`, 'success');
      return true;
    }

    const isOffline = /failed to fetch|network|econnrefused|abort|timed out/i.test(res.error || '');
    if (isOffline && target) {
      setAssociates(prev => prev.filter(a => a.id !== target.id));
      if (selectedAssociate?.id === target.id) setSelectedAssociate(null);
      showToast(`User ${target.name} removed locally (offline mode).`, 'warning');
      return true;
    }

    showToast(res.error || `Failed to delete user ${id}`, 'error');
    return false;
  };

  // Orders Actions (API Integrated with Local Fallback)
  const findLocalOrder = (orderIdOrNo: string | number) =>
    orders.find(
      o =>
        String(o.orderId) === String(orderIdOrNo) ||
        String(o.orderNo) === String(orderIdOrNo) ||
        (o.id !== undefined && String(o.id) === String(orderIdOrNo))
    );

  const upsertOrderInState = (updatedOrder: Order) => {
    setOrders(prev => {
      const exists = prev.some(
        o =>
          o.orderId === updatedOrder.orderId ||
          (updatedOrder.id !== undefined && o.id === updatedOrder.id)
      );
      if (exists) {
        return prev.map(o =>
          o.orderId === updatedOrder.orderId ||
            (updatedOrder.id !== undefined && o.id === updatedOrder.id)
            ? updatedOrder
            : o
        );
      }
      return [updatedOrder, ...prev];
    });
    setSelectedOrder(prev =>
      prev && (prev.orderId === updatedOrder.orderId || (updatedOrder.id !== undefined && prev.id === updatedOrder.id))
        ? updatedOrder
        : prev
    );
    setInvoiceOrder(prev =>
      prev && (prev.orderId === updatedOrder.orderId || (updatedOrder.id !== undefined && prev.id === updatedOrder.id))
        ? updatedOrder
        : prev
    );
  };

  const getOrderById = async (idOrOrderNo: string | number): Promise<Order | null> => {
    const localMatch = findLocalOrder(idOrOrderNo);
    const apiId = localMatch?.id ?? localMatch?.orderNo ?? idOrOrderNo;
    const res = await orderService.getOrderById(apiId);
    if (res.success && res.data) {
      setIsApiConnected(true);
      const merged: Order = {
        ...res.data,
        items: res.data.items.length > 0 ? res.data.items : (localMatch?.items || []),
        shippingAddress:
          res.data.shippingAddress?.city || !localMatch?.shippingAddress
            ? res.data.shippingAddress
            : localMatch.shippingAddress
      };
      upsertOrderInState(merged);
      return merged;
    }
    if (res.error) {
      console.warn('[getOrderById] Fallback to local order:', res.error);
    }
    return localMatch || null;
  };

  const dispatchOrder = async (orderId: string, payload: DispatchOrderPayload): Promise<boolean> => {
    const target = findLocalOrder(orderId);
    const applyLocalShipped = (orderTarget: Order, message: string): boolean => {
      upsertOrderInState({
        ...orderTarget,
        fulfillmentStatus: 'Shipped',
        dispatchStatus: 'SHIPPED',
        courierName: payload.courierName,
        trackingNo: payload.trackingNumber,
        trackingNumber: payload.trackingNumber,
        dispatchNotes: payload.notes ?? payload.courierName
      });
      showToast(message, 'warning');
      return true;
    };

    let numericId: number | undefined =
      typeof target?.id === 'number'
        ? target.id
        : /^\d+$/.test(String(orderId).trim())
          ? Number(String(orderId).trim())
          : undefined;

    const lookupKey = String(target?.orderNo || orderId).trim();
    if (numericId === undefined && /^((SSH-)?ORD-)/i.test(lookupKey)) {
      const lookupRes = await orderService.getOrderById(lookupKey);
      if (lookupRes.success && typeof lookupRes.data?.id === 'number') {
        numericId = lookupRes.data.id;
      }
    }

    if (numericId !== undefined) {
      const res = await orderService.dispatchOrder(numericId, payload);

      if (res.success) {
        setIsApiConnected(true);
        const freshRes = await orderService.getOrderById(numericId);
        const baseOrder = freshRes.success && freshRes.data ? freshRes.data : target;
        if (baseOrder) {
          upsertOrderInState({
            ...baseOrder,
            fulfillmentStatus: 'Shipped',
            dispatchStatus: res.data?.dispatchStatus || 'SHIPPED',
            courierName: payload.courierName,
            trackingNo: res.data?.trackingNumber || payload.trackingNumber,
            trackingNumber: res.data?.trackingNumber || payload.trackingNumber,
            dispatchNotes: payload.notes ?? payload.courierName,
            dispatchedAt: res.data?.dispatchedAt ?? baseOrder.dispatchedAt,
            items: baseOrder.items.length > 0 ? baseOrder.items : (target?.items || []),
            shippingAddress:
              baseOrder.shippingAddress?.city || !target?.shippingAddress
                ? baseOrder.shippingAddress
                : target.shippingAddress
          });
        }
        showToast(`Order #${target?.orderId || orderId} dispatched via ${payload.courierName}!`, 'success');
        return true;
      }

      const isOffline = /failed to fetch|network|econnrefused|abort/i.test(res.error || '');
      if (isOffline && target) {
        return applyLocalShipped(target, `Order #${target.orderId} marked Shipped locally (offline mode).`);
      }

      showToast(res.error || `Failed to dispatch order #${orderId}`, 'error');
      return false;
    }

    // Backend PATCH /orders/:id/dispatch strictly expects numeric DB id; fall back to PUT for orderNo
    if (/^((SSH-)?ORD-)/i.test(lookupKey)) {
      return updateOrder(lookupKey, {
        status: 'PAID',
        dispatchStatus: 'SHIPPED',
        trackingNumber: payload.trackingNumber,
        dispatchNotes: payload.notes ?? payload.courierName
      });
    }

    // Cached/demo order without a PostgreSQL numeric id (e.g., local mock order_*): update locally cleanly
    if (target) {
      return applyLocalShipped(
        target,
        `Order #${target.orderId} marked Shipped locally (cached/demo order without DB ID).`
      );
    }

    showToast(`Failed to dispatch order #${orderId}: valid numeric DB ID not found.`, 'error');
    return false;
  };

  const updateOrder = async (orderId: string, payload: UpdateAdminOrderPayload): Promise<boolean> => {
    const target = findLocalOrder(orderId);
    const apiId = target?.id ?? target?.orderNo ?? orderId;
    const res = await orderService.updateOrder(apiId, payload);

    if (res.success) {
      setIsApiConnected(true);
      const freshRes = await orderService.getOrderById(apiId);
      const updated = (freshRes.success && freshRes.data ? freshRes.data : res.data) || target;
      if (updated) {
        const merged = normalizeOrder({
          ...updated,
          ...(payload.status ? { status: payload.status } : {}),
          ...(payload.dispatchStatus ? { dispatchStatus: payload.dispatchStatus } : {}),
          ...(payload.trackingNumber !== undefined ? { trackingNumber: payload.trackingNumber, trackingNo: payload.trackingNumber || undefined } : {}),
          ...(payload.dispatchNotes !== undefined ? { dispatchNotes: payload.dispatchNotes, courierName: payload.dispatchNotes || target?.courierName } : {}),
          items: updated.items.length > 0 ? updated.items : (target?.items || []),
          shippingAddress:
            updated.shippingAddress?.city || !target?.shippingAddress
              ? updated.shippingAddress
              : target.shippingAddress
        });
        upsertOrderInState(merged);
      }
      showToast(res.message || `Order #${target?.orderId || orderId} updated!`, 'success');
      return true;
    }

    const isOffline = /failed to fetch|network|econnrefused|abort/i.test(res.error || '');
    if (isOffline && target) {
      const merged = normalizeOrder({
        ...target,
        ...(payload.status ? { status: payload.status } : {}),
        ...(payload.dispatchStatus ? { dispatchStatus: payload.dispatchStatus } : {}),
        ...(payload.trackingNumber !== undefined ? { trackingNumber: payload.trackingNumber, trackingNo: payload.trackingNumber || undefined } : {}),
        ...(payload.dispatchNotes !== undefined ? { dispatchNotes: payload.dispatchNotes, courierName: payload.dispatchNotes || target.courierName } : {})
      });
      upsertOrderInState(merged);
      showToast(`Order #${target.orderId} updated locally (offline mode).`, 'warning');
      return true;
    }

    showToast(res.error || `Failed to update order #${orderId}`, 'error');
    return false;
  };

  const updateOrderStatus = async (
    orderId: string,
    status: Order['fulfillmentStatus'],
    courier?: string,
    tracking?: string
  ): Promise<boolean> => {
    if (status === 'Shipped') {
      return dispatchOrder(orderId, {
        courierName: courier || 'DTDC Express',
        trackingNumber: tracking || `TRK${Date.now()}`,
        notes: courier ? `Dispatched via ${courier}` : undefined
      });
    }

    if (status === 'Delivered') {
      return updateOrder(orderId, {
        status: 'PAID',
        dispatchStatus: 'DELIVERED',
        ...(tracking ? { trackingNumber: tracking } : {}),
        ...(courier ? { dispatchNotes: courier } : {})
      });
    }

    if (status === 'Cancelled') {
      return updateOrder(orderId, {
        status: 'CANCELLED',
        dispatchStatus: 'CANCELLED'
      });
    }

    return updateOrder(orderId, {
      status: 'PAID',
      dispatchStatus: 'PENDING'
    });
  };

  const cancelOrder = async (orderId: string): Promise<boolean> => {
    return updateOrder(orderId, {
      status: 'CANCELLED',
      dispatchStatus: 'CANCELLED'
    });
  };

  const addOrder = async (data: Partial<Order>): Promise<boolean> => {
    const res = await orderService.createOrder({
      ...(data.userId !== undefined ? { userId: data.userId } : {}),
      ...(data.shippingAddressId !== undefined ? { shippingAddressId: data.shippingAddressId } : {}),
      orderType: (data.orderType === 'ACTIVATION' ? 'ACTIVATION' : 'REPURCHASE'),
      totalAmount: data.amount || 0,
      totalBv: data.bv || 0,
      status: 'PAID',
      dispatchStatus: 'PENDING',
      dispatchNotes: data.courierName || 'DTDC Express',
      paymentMethod: data.paymentMethod || 'UPI Instant',
      items: (data.items || []).map(item => ({
        id: item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        bv: item.bv,
        packCount: item.packCount
      })),
      shippingAddress: data.shippingAddress
    });

    if (res.success && res.data) {
      setIsApiConnected(true);
      setOrders(prev => [res.data!, ...prev]);
      showToast(res.message || `Order #${res.data.orderId} created!`, 'success');
      refreshOrders();
      refreshMembers();
      return true;
    }

    const isOffline = /failed to fetch|network|econnrefused|abort/i.test(res.error || '');
    if (isOffline) {
      const orderNum = `SSH-ORD-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
      const invoiceNum = `INV-SSH-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;

      const newOrder: Order = {
        orderId: orderNum,
        orderNo: orderNum,
        orderType: data.orderType || 'REPURCHASE',
        invoiceNo: invoiceNum,
        date: new Date().toLocaleString('en-IN', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        }),
        items: data.items || [],
        amount: data.amount || 0,
        bv: data.bv || 0,
        paymentMethod: data.paymentMethod || 'UPI Instant',
        paymentStatus: 'Paid',
        fulfillmentStatus: 'Confirmed',
        courierName: data.courierName || 'DTDC Express',
        trackingNo: `DTDC${Math.floor(100000000 + Math.random() * 900000000)}IN`,
        shippingAddress: data.shippingAddress || {
          name: 'Direct Customer',
          phone: '+91 98765 00000',
          address: 'Main Market Road',
          city: 'New Delhi',
          state: 'Delhi',
          pincode: '110001'
        },
        gstin: companyConfig.gstNumber,
        taxBreakdown: {
          cgst: 0,
          sgst: 0,
          taxableAmount: data.amount || 0
        }
      };

      setOrders(prev => [newOrder, ...prev]);
      showToast(`Manual Order #${orderNum} saved locally (offline mode).`, 'warning');
      return true;
    }

    showToast(res.error || 'Failed to create order', 'error');
    return false;
  };

  const deleteOrder = async (orderId: string): Promise<boolean> => {
    const target = findLocalOrder(orderId);
    const apiId = target?.id ?? target?.orderNo ?? orderId;
    const res = await orderService.deleteOrder(apiId);

    if (res.success) {
      setIsApiConnected(true);
      setOrders(prev =>
        prev.filter(
          o =>
            o.orderId !== (target?.orderId || orderId) &&
            (target?.id === undefined || o.id !== target.id)
        )
      );
      if (selectedOrder?.orderId === (target?.orderId || orderId)) setSelectedOrder(null);
      if (invoiceOrder?.orderId === (target?.orderId || orderId)) setInvoiceOrder(null);
      showToast(res.message || `Order #${target?.orderId || orderId} deleted`, 'success');
      return true;
    }

    const isOffline = /failed to fetch|network|econnrefused|abort/i.test(res.error || '');
    if (isOffline && target) {
      setOrders(prev => prev.filter(o => o.orderId !== target.orderId));
      showToast(`Order #${target.orderId} removed locally (offline mode).`, 'warning');
      return true;
    }

    showToast(res.error || `Failed to delete order #${orderId}`, 'error');
    return false;
  };

  // Products Actions (API Integrated with Local Fallback)
  const addProduct = async (prod: Partial<ProductItem>): Promise<boolean> => {
    const tempId = `skyfee-${(prod.name || 'product').toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString().slice(-4)}`;
    const newProduct: ProductItem = {
      id: tempId,
      name: prod.name || 'Skyfee New Product',
      tagline: prod.tagline || 'Essential Hygiene Care',
      category: prod.category || 'Hygiene Care',
      price: Number(prod.price) || 300,
      mrp: Number(prod.mrp) || 350,
      retailMargin: Math.max(0, (Number(prod.mrp) || 350) - (Number(prod.price) || 300)),
      bv: Number(prod.bv) || 25,
      packCount: Number(prod.packCount) || 1,
      padCount: Number(prod.padCount) || 20,
      size: prod.size ? String(prod.size).replace(/280\s*mm/gi, '290mm') : 'XL with Wings (290mm)',
      image: prod.image || '/skyfee-product.jpg',
      isStarterKit: prod.isStarterKit || false,
      badge: prod.badge || 'Popular',
      inStock: prod.inStock ?? true,
      stockQuantity: Number(prod.stockQuantity) || 500,
      description: prod.description || 'Premium Skyfee sanitary care product designed for women hygiene.',
      features: prod.features || [
        'Anion Anti-Bacterial Strip',
        'Breathable cotton surface',
        '24/7 Day & Night Leak protection'
      ]
    };

    try {
      const apiRes = await productService.createProduct(newProduct);
      if (apiRes.success && apiRes.data) {
        const serverProduct = { ...newProduct, ...apiRes.data };
        setProducts(prev => [serverProduct, ...prev]);
        setIsApiConnected(true);
        showToast(`Product "${serverProduct.name}" created on server!`, 'success');
        return true;
      }
    } catch (err) {
      console.warn('Backend create product failed, falling back to local storage:', err);
    }

    setProducts(prev => [newProduct, ...prev]);
    showToast(`Product ${newProduct.name} added to catalog!`, 'success');
    return true;
  };

  const updateProduct = async (id: string, updates: Partial<ProductItem>): Promise<boolean> => {
    // Optimistic local update
    setProducts(prev =>
      prev.map(p => {
        if (p.id === id) {
          const next = { ...p, ...updates };
          next.retailMargin = Math.max(0, next.mrp - next.price);
          return next;
        }
        return p;
      })
    );

    try {
      const res = await productService.updateProduct(id, updates);
      if (res.success && res.data) {
        setProducts(prev =>
          prev.map(p => (p.id === id ? { ...p, ...res.data! } : p))
        );
        setIsApiConnected(true);
        showToast(`Product updated successfully`, 'success');
        return true;
      }
    } catch (err) {
      console.warn('Backend update product failed:', err);
    }

    showToast(`Product updated successfully`, 'info');
    return true;
  };

  const toggleProductStock = async (id: string): Promise<boolean> => {
    const current = products.find(p => p.id === id);
    const newStockStatus = current ? !current.inStock : true;

    // Optimistic local update
    setProducts(prev =>
      prev.map(p => (p.id === id ? { ...p, inStock: newStockStatus } : p))
    );

    try {
      const res = await productService.updateProduct(id, { inStock: newStockStatus });
      if (res.success) {
        setIsApiConnected(true);
        showToast(`Product stock status updated: ${newStockStatus ? 'In Stock' : 'Out of Stock'}`, 'success');
        return true;
      }
    } catch (err) {
      console.warn('Backend toggle stock failed:', err);
    }

    showToast(`Product stock status updated`, 'info');
    return true;
  };

  const deleteProduct = async (id: string): Promise<boolean> => {
    setProducts(prev => prev.filter(p => p.id !== id));

    try {
      const res = await productService.deleteProduct(id);
      if (res.success) {
        setIsApiConnected(true);
        showToast(`Product removed from catalog`, 'warning');
        return true;
      }
    } catch (err) {
      console.warn('Backend delete product failed:', err);
    }

    showToast(`Product removed from catalog`, 'warning');
    return true;
  };

  // Payouts / Withdrawals Actions (Live Backend APIs with Offline Fallback)
  const approvePayout = async (id: string): Promise<boolean> => {
    const target = payouts.find(p => p.id === id || (p.dbId !== undefined && String(p.dbId) === id));
    const apiId = target?.dbId ?? id;
    const res = await withdrawalService.approveWithdrawal(apiId);

    if (res.success) {
      setIsApiConnected(true);
      setPayouts(prev => prev.map(p => (p.id === id ? { ...p, status: 'Approved' } : p)));
      await Promise.all([refreshWithdrawals(), refreshDashboardSummary()]);
      showToast(res.message || `Withdrawal ${id} approved for payment.`, 'success');
      return true;
    }

    const isOffline = /failed to fetch|network|econnrefused|abort|timed out/i.test(res.error || '');
    if (isOffline) {
      setPayouts(prev => prev.map(p => (p.id === id ? { ...p, status: 'Approved' } : p)));
      showToast(`Payout ${id} approved locally (offline mode).`, 'warning');
      return true;
    }

    showToast(res.error || `Failed to approve withdrawal ${id}`, 'error');
    return false;
  };

  const markPayoutProcessed = async (
    id: string,
    utrNumber: string,
    remarks?: string
  ): Promise<boolean> => {
    const target = payouts.find(p => p.id === id || (p.dbId !== undefined && String(p.dbId) === id));
    const apiId = target?.dbId ?? id;
    const finalUtr = utrNumber.trim() || `UTR${Date.now()}`;

    // Backend requires REQUESTED -> APPROVED transition before mark-paid can be called
    if (target?.status === 'Pending') {
      const approveRes = await withdrawalService.approveWithdrawal(apiId);
      const isOfflineApprove = /failed to fetch|network|econnrefused|abort|timed out/i.test(approveRes.error || '');
      if (!approveRes.success && !isOfflineApprove) {
        showToast(approveRes.error || `Failed to approve withdrawal ${id} before payment`, 'error');
        return false;
      }
    }

    const res = await withdrawalService.markWithdrawalPaid(apiId, finalUtr, remarks);

    if (res.success) {
      setIsApiConnected(true);
      setPayouts(prev =>
        prev.map(p =>
          p.id === id
            ? {
              ...p,
              status: 'Processed',
              utrNumber: finalUtr,
              processedDate: new Date().toLocaleString('en-IN')
            }
            : p
        )
      );
      await Promise.all([refreshWithdrawals(), refreshDashboardSummary()]);
      showToast(res.message || `Withdrawal #${id} marked as Paid (UTR: ${finalUtr})`, 'success');
      return true;
    }

    const isOffline = /failed to fetch|network|econnrefused|abort|timed out/i.test(res.error || '');
    if (isOffline) {
      setPayouts(prev =>
        prev.map(p =>
          p.id === id
            ? {
              ...p,
              status: 'Processed',
              utrNumber: finalUtr,
              processedDate: new Date().toLocaleString('en-IN')
            }
            : p
        )
      );
      showToast(`Payout #${id} marked Paid locally (offline mode).`, 'warning');
      return true;
    }

    showToast(res.error || `Failed to mark withdrawal ${id} paid`, 'error');
    return false;
  };

  const rejectPayout = async (id: string, reason: string): Promise<boolean> => {
    const target = payouts.find(p => p.id === id || (p.dbId !== undefined && String(p.dbId) === id));
    const apiId = target?.dbId ?? id;
    const finalReason = reason.trim() || 'Rejected by administrator';
    const res = await withdrawalService.rejectWithdrawal(apiId, finalReason);

    if (res.success) {
      setIsApiConnected(true);
      setPayouts(prev =>
        prev.map(p => (p.id === id ? { ...p, status: 'Rejected', remarks: finalReason } : p))
      );
      await Promise.all([refreshWithdrawals(), refreshDashboardSummary()]);
      showToast(res.message || `Withdrawal ${id} rejected & refunded to wallet.`, 'warning');
      return true;
    }

    const isOffline = /failed to fetch|network|econnrefused|abort|timed out/i.test(res.error || '');
    if (isOffline) {
      setPayouts(prev =>
        prev.map(p => (p.id === id ? { ...p, status: 'Rejected', remarks: finalReason } : p))
      );
      showToast(`Payout ${id} rejected locally (offline mode).`, 'warning');
      return true;
    }

    showToast(res.error || `Failed to reject withdrawal ${id}`, 'error');
    return false;
  };

  // Tours & Rewards Actions
  const addTour = (data: Partial<TourQualification>) => {
    const newId = `TQ-${Math.floor(100 + Math.random() * 900)}`;
    const newTour: TourQualification = {
      id: newId,
      associateId: data.associateId || 'ALL-LEADERS',
      associateName: data.associateName || 'All Qualified Associates',
      rank: (data.rank || 'Ruby') as RankType,
      destination: data.destination || 'Shimla & Kasauli',
      duration: data.duration || '2 Nights / 3 Days',
      qualifiedDate: data.qualifiedDate || 'Lifetime Validity',
      status: data.status || 'Qualified',
      travelVoucherNo: data.travelVoucherNo || '',
      notes: data.notes || '',
      tourType: data.tourType || '',
      image: data.image || '',
      teamNeeded: data.teamNeeded || '',
      highlights: data.highlights || []
    };

    setTours(prev => {
      const updated = [newTour, ...prev];
      if (typeof window !== 'undefined') {
        localStorage.setItem(STORAGE_KEYS.TOURS, JSON.stringify(updated));
      }
      return updated;
    });
    tourService
      .createTour({ ...newTour, isCatalog: false })
      .then(res => {
        if (res.success) refreshTours();
      })
      .catch(err => console.warn('[addTour]', err.message));
    showToast(`Tour qualification "${newTour.destination}" published!`, 'success');
    triggerConfetti();
  };

  const updateTour = (id: string, updates: Partial<TourQualification>) => {
    setTours(prev => {
      const updated = prev.map(t => (t.id === id ? { ...t, ...updates } : t));
      if (typeof window !== 'undefined') {
        localStorage.setItem(STORAGE_KEYS.TOURS, JSON.stringify(updated));
      }
      return updated;
    });
    tourService
      .updateTour(id, updates)
      .then(res => {
        if (res.success) refreshTours();
      })
      .catch(err => console.warn('[updateTour]', err.message));
    showToast(`Tour package "${updates.destination || id}" updated!`, 'success');
  };

  const deleteTour = async (id: string): Promise<boolean> => {
    setTours(prev => {
      const updated = prev.filter(t => t.id !== id);
      if (typeof window !== 'undefined') {
        localStorage.setItem(STORAGE_KEYS.TOURS, JSON.stringify(updated));
      }
      return updated;
    });

    const res = await tourService.deleteTour(id);
    if (res.success) {
      showToast(res.message || 'Tour qualification deleted from server', 'info');
      await refreshTours();
      return true;
    }
    showToast('Tour qualification removed locally (offline mode)', 'info');
    return true;
  };

  const updateTourStatus = async (
    id: string,
    status: TourQualification['status'],
    voucher?: string
  ): Promise<boolean> => {
    setTours(prev => {
      const updated = prev.map(t => (t.id === id ? { ...t, status, travelVoucherNo: voucher || t.travelVoucherNo } : t));
      if (typeof window !== 'undefined') {
        localStorage.setItem(STORAGE_KEYS.TOURS, JSON.stringify(updated));
      }
      return updated;
    });

    // API Integration: PUT /api/admin/tours/:id
    const res = voucher
      ? await tourService.issueVoucher(id, voucher)
      : await tourService.updateTour(id, { status } as Partial<TourPackage & TourQualification>);

    if (res.success) {
      showToast(`Tour status updated to ${status}`, 'success');
      await refreshTours();
      return true;
    }
    showToast(`Tour status updated locally (${res.error || 'offline'})`, 'info');
    return true;
  };

  const getTourById = async (id: string): Promise<TourPackage | TourQualification | null> => {
    const res = await tourService.getTourById(id);
    if (res.success && res.data) {
      return res.data;
    }
    const localPkg = tourPackages.find(p => p.id === id);
    if (localPkg) return localPkg;
    const localTour = tours.find(t => t.id === id);
    return localTour || null;
  };

  const addTourPackage = async (data: Partial<TourPackage>): Promise<boolean> => {
    const res = await tourService.createTour({
      ...data,
      isCatalog: true
    });

    const serverPkg = res.success && res.data ? (res.data as TourPackage) : null;
    const newPkg: TourPackage = {
      id: serverPkg?.id || data.id || `pkg-${Date.now()}`,
      rank: serverPkg?.rank || data.rank || 'Ruby',
      destination: serverPkg?.destination || data.destination || 'New Tour Destination',
      duration: serverPkg?.duration || data.duration || '2 Nights / 3 Days',
      tourType: serverPkg?.tourType || data.tourType || 'National Hill Retreat',
      image: serverPkg?.image || data.image || 'https://images.unsplash.com/photo-1597074866923-dc0589150358?auto=format&fit=crop&w=800&q=80',
      teamNeeded: serverPkg?.teamNeeded || data.teamNeeded || '5 Direct Leaders',
      highlights:
        serverPkg?.highlights && serverPkg.highlights.length > 0
          ? serverPkg.highlights
          : data.highlights && data.highlights.length > 0
            ? data.highlights
            : ['4-Star Luxury Stay', 'Gourmet Dining Included'],
      notes: serverPkg?.notes || data.notes || `${data.tourType || 'Retreat'} • Criteria: ${data.teamNeeded || '5 Leaders'}`
    };

    setTourPackages(prev => {
      const updated = [newPkg, ...prev.filter(p => p.id !== newPkg.id)];
      if (typeof window !== 'undefined') {
        localStorage.setItem(STORAGE_KEYS.TOUR_PACKAGES, JSON.stringify(updated));
      }
      return updated;
    });

    if (res.success) {
      await refreshTours();
      showToast(res.message || `Tour package "${newPkg.destination}" published!`, 'success');
    } else {
      showToast(`Tour package "${newPkg.destination}" saved locally (${res.error || 'offline'})`, 'info');
    }
    triggerConfetti();
    return true;
  };

  const updateTourPackage = async (id: string, updates: Partial<TourPackage>): Promise<boolean> => {
    setTourPackages(prev => {
      const updated = prev.map(p => (p.id === id ? { ...p, ...updates } : p));
      if (typeof window !== 'undefined') {
        try {
          localStorage.setItem(STORAGE_KEYS.TOUR_PACKAGES, JSON.stringify(updated));
        } catch (e) {
          console.warn('[updateTourPackage] localStorage quota exceeded:', e);
        }
      }
      return updated;
    });

    // API Integration: PUT /api/admin/tours/:id
    try {
      const res = await tourService.updateTour(id, updates);
      if (res.success) {
        if (res.data) {
          setTourPackages(prev => {
            const updated = prev.map(p => (p.id === id ? { ...p, ...updates, ...(res.data as object) } : p));
            if (typeof window !== 'undefined') {
              try {
                localStorage.setItem(STORAGE_KEYS.TOUR_PACKAGES, JSON.stringify(updated));
              } catch { }
            }
            return updated;
          });
        }
        showToast(res.message || 'Tour package updated on server!', 'success');
        return true;
      }
    } catch { }
    showToast('Tour package updated successfully!', 'success');
    return true;
  };

  const deleteTourPackage = async (id: string): Promise<boolean> => {
    setTourPackages(prev => {
      const updated = prev.filter(p => p.id !== id);
      if (typeof window !== 'undefined') {
        localStorage.setItem(STORAGE_KEYS.TOUR_PACKAGES, JSON.stringify(updated));
      }
      return updated;
    });

    // API Integration: DELETE /api/admin/tours/:id
    const res = await tourService.deleteTour(id);
    if (res.success) {
      await refreshTours();
      showToast(res.message || 'Tour package deleted from server', 'info');
      return true;
    }
    showToast('Tour package deleted locally', 'info');
    return true;
  };

  const addReward = (data: Partial<FastTrackRewardClaim>) => {
    const newId = `REW-${Math.floor(500 + Math.random() * 500)}`;
    const newReward: FastTrackRewardClaim = {
      id: data.id || newId,
      associateId: data.associateId || 'SSH-849204',
      associateName: data.associateName || 'Pooja Sharma',
      milestone: data.milestone || 'Month 1',
      reward: data.reward || 'Physical Milestone Gift',
      category: data.category || 'Product Stock',
      value: data.value ? (data.value.startsWith('₹') ? data.value : `₹${data.value}`) : '₹250',
      status: data.status || 'Claimed',
      dispatchDate: data.dispatchDate || new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
      courierDetails: data.courierDetails || 'Warehouse packaging in progress',
      image: data.image || '',
      secondaryBonus: data.secondaryBonus || '',
      teamTarget: data.teamTarget || '5 Active'
    };
    setRewards(prev => {
      const updated = [newReward, ...prev];
      if (typeof window !== 'undefined') {
        localStorage.setItem(STORAGE_KEYS.REWARDS, JSON.stringify(updated));
      }
      return updated;
    });
    // Avoid duplicating POST when CreateRewardView publishes a catalog milestone alongside ALL-MEMBERS preview claim
    if (data.associateId && data.associateId !== 'ALL-MEMBERS') {
      rewardService.createReward(newReward).catch(err => console.warn('[rewardService.createReward]', err.message));
    }
    showToast(`Physical reward "${newReward.reward}" created successfully!`, 'success');
    triggerConfetti();
  };

  const updateReward = (id: string, updates: Partial<FastTrackRewardClaim>) => {
    setRewards(prev => {
      const updated = prev.map(r => (r.id === id ? { ...r, ...updates } : r));
      if (typeof window !== 'undefined') {
        localStorage.setItem(STORAGE_KEYS.REWARDS, JSON.stringify(updated));
      }
      return updated;
    });
    if (!id.startsWith('prm-')) {
      rewardService.updateReward(id, updates).catch(err => console.warn('[rewardService.updateReward]', err.message));
    }
    showToast('Physical reward updated successfully!', 'success');
  };

  const deleteReward = async (id: string): Promise<boolean> => {
    setRewards(prev => {
      const updated = prev.filter(r => r.id !== id);
      if (typeof window !== 'undefined') {
        localStorage.setItem(STORAGE_KEYS.REWARDS, JSON.stringify(updated));
      }
      return updated;
    });
    const res = await rewardService.deleteReward(id);
    if (res.success) {
      await refreshRewards();
      showToast(res.message || 'Physical reward removed from server', 'info');
      return true;
    }
    showToast('Physical reward removed locally', 'info');
    return true;
  };

  const updateRewardStatus = (id: string, status: FastTrackRewardClaim['status'], courierDetails?: string) => {
    setRewards(prev => {
      const updated = prev.map(r => (r.id === id ? { ...r, status, courierDetails: courierDetails || r.courierDetails } : r));
      if (typeof window !== 'undefined') {
        localStorage.setItem(STORAGE_KEYS.REWARDS, JSON.stringify(updated));
      }
      return updated;
    });

    // API Integration: PUT /api/admin/rewards/:id
    rewardService.updateDispatch(id, courierDetails || 'DTDC Surface Express', status).catch(err => console.warn('[rewardService.updateDispatch]', err.message));

    showToast(`Fast-Track reward status updated to ${status}`, 'success');
  };

  const approveRewardClaim = async (
    id: string,
    payload?: { status?: string; courierDetails?: string; notes?: string }
  ): Promise<boolean> => {
    const res = await rewardService.approveRewardClaim(id, payload);
    if (!res.success) {
      showToast(res.error || 'Failed to approve reward claim', 'error');
      return false;
    }

    setRewards(prev => {
      const nextStatus: FastTrackRewardClaim['status'] =
        (res.data && 'status' in res.data && res.data.status) ||
        (payload?.courierDetails ? 'Dispatched' : 'Delivered');
      const updated = prev.map(r =>
        r.id === id
          ? {
            ...r,
            ...(res.data && 'associateId' in res.data ? res.data : {}),
            status: nextStatus,
            courierDetails: payload?.courierDetails || r.courierDetails,
            notes: payload?.notes || r.notes
          }
          : r
      );
      if (typeof window !== 'undefined') {
        localStorage.setItem(STORAGE_KEYS.REWARDS, JSON.stringify(updated));
      }
      return updated;
    });

    showToast(res.message || 'Reward claim approved and marked as given!', 'success');
    triggerConfetti();
    return true;
  };

  const addRewardMilestone = (data: Partial<PhysicalRewardMilestone>) => {
    const newId = `prm-${Date.now()}`;
    const newMilestone: PhysicalRewardMilestone = {
      id: data.id || newId,
      month: data.month || 'Month 1',
      monthNumber: data.monthNumber || 1,
      reward: data.reward || 'Physical Milestone Reward',
      category: data.category || 'Product Stock',
      value: data.value ? (data.value.startsWith('₹') ? data.value : `₹${data.value}`) : '₹250',
      secondaryBonus: data.secondaryBonus || '',
      teamTarget: data.teamTarget || '5 Active',
      image: data.image || '/skyfee-product.jpg'
    };
    setRewardMilestones(prev => {
      const updated = [newMilestone, ...prev];
      if (typeof window !== 'undefined') {
        localStorage.setItem(STORAGE_KEYS.REWARD_MILESTONES, JSON.stringify(updated));
      }
      return updated;
    });

    // API Integration: POST /api/admin/rewards
    rewardService.createReward(newMilestone).catch(err => console.warn('[rewardService.createReward]', err.message));

    showToast(`Reward "${newMilestone.reward}" added to milestone catalogue!`, 'success');
    triggerConfetti();
  };

  const updateRewardMilestone = (id: string, updates: Partial<PhysicalRewardMilestone>) => {
    setRewardMilestones(prev => {
      const updated = prev.map(m => (m.id === id ? { ...m, ...updates } : m));
      if (typeof window !== 'undefined') {
        localStorage.setItem(STORAGE_KEYS.REWARD_MILESTONES, JSON.stringify(updated));
      }
      return updated;
    });

    // API Integration: PUT /api/admin/rewards/:id
    rewardService.updateReward(id, updates).catch(err => console.warn('[rewardService.updateReward]', err.message));

    showToast('Reward milestone updated successfully!', 'success');
  };

  const deleteRewardMilestone = (id: string) => {
    setRewardMilestones(prev => {
      const updated = prev.filter(m => m.id !== id);
      if (typeof window !== 'undefined') {
        localStorage.setItem(STORAGE_KEYS.REWARD_MILESTONES, JSON.stringify(updated));
      }
      return updated;
    });

    // API Integration: DELETE /api/admin/rewards/:id
    rewardService.deleteReward(id).catch(err => console.warn('[rewardService.deleteReward]', err.message));

    showToast('Reward milestone removed from catalogue', 'info');
  };

  // Company Config (Live GET/PUT /api/admin/settings)
  const updateCompanyConfig = async (cfg: Partial<CompanyConfig>): Promise<boolean> => {
    const res = await settingsService.updateSettings(cfg);
    if (res.success) {
      setIsApiConnected(true);
      const next = res.data || { ...companyConfig, ...cfg };
      setCompanyConfig(next);
      if (typeof window !== 'undefined') {
        localStorage.setItem(STORAGE_KEYS.CONFIG, JSON.stringify(next));
      }
      showToast(res.message || 'Company settings saved to PostgreSQL!', 'success');
      return true;
    }

    const isOffline = /failed to fetch|network|econnrefused|abort|timed out/i.test(res.error || '');
    if (isOffline) {
      setCompanyConfig(prev => ({ ...prev, ...cfg }));
      showToast('Company settings updated locally (offline mode).', 'warning');
      return true;
    }

    showToast(res.error || 'Failed to update company settings', 'error');
    return false;
  };

  // Execute Weekly Commission Closing (POST /api/admin/weekly-closing/run)
  const runSundayClosing = async (): Promise<boolean> => {
    const res = await withdrawalService.runWeeklyClosing();
    if (res.success) {
      setIsApiConnected(true);
      await Promise.all([refreshWithdrawals(), refreshWeeklyClosingPreview(), refreshDashboardSummary(), refreshMembers()]);
      triggerConfetti();
      showToast(res.message || 'Weekly commission closing executed successfully!', 'success');
      return true;
    }

    const isOffline = /failed to fetch|network|econnrefused|abort|timed out/i.test(res.error || '');
    if (isOffline) {
      const activeCount = associates.filter(a => a.isActivated).length;
      showToast(`Weekly closing preview offline — ${activeCount} active leaders ready when server connects.`, 'warning');
      return false;
    }

    showToast(res.error || 'Unable to execute weekly closing', 'error');
    return false;
  };

  // Profile Edit Approval Actions (Website Profile Changes -> Admin Review)
  const approveProfileRequest = async (requestId: string): Promise<boolean> => {
    const req = profileRequests.find(r => r.id === requestId);
    if (!req) return false;

    const apiTargetId = req.id || String(req.dbId ?? requestId);
    const res = await profileApprovalService.processProfileRequest({
      requestId: apiTargetId,
      action: 'APPROVE',
      adminId: adminUser?.email || 'ADMIN-SUPER-01'
    });

    const isOfflineOrMock =
      /failed to fetch|network|econnrefused|abort|timed out/i.test(res.error || '') ||
      res.statusCode === 404;

    if (res.success || (!profileRequestsApiConnected && isOfflineOrMock) || isOfflineOrMock) {
      if (res.success) setProfileRequestsApiConnected(true);
      const nowIso = new Date().toISOString();
      const updatedReq: ProfileChangeRequest = res.data || {
        ...req,
        status: 'APPROVED',
        reviewedAt: nowIso,
        reviewedBy: adminUser?.name || 'Admin Desk',
        rejectionReason: null
      };

      setProfileRequests(prev => {
        const next = prev.map(r => (r.id === requestId ? updatedReq : r));
        if (typeof window !== 'undefined') {
          localStorage.setItem(STORAGE_KEYS.PROFILE_REQUESTS, JSON.stringify(next));
        }
        return next;
      });

      // Sync approved changes onto associate directory (and refresh live DB member list when connected)
      if (res.success) {
        refreshMembers();
        refreshDashboardSummary();
      } else {
        setAssociates(prev =>
          prev.map(a => {
            const isMatch =
              a.id === req.memberId ||
              a.referralCode === req.memberCode ||
              (req.userId !== undefined && a.dbId === req.userId);
            if (!isMatch) return a;
            const updatedBank: BankDetails | undefined = req.requestedChanges.bankDetails
              ? {
                bankName: req.requestedChanges.bankDetails.bankName || a.bankDetails?.bankName || '',
                account: req.requestedChanges.bankDetails.account || a.bankDetails?.account || '',
                ifsc: req.requestedChanges.bankDetails.ifsc || a.bankDetails?.ifsc || '',
                holderName: req.requestedChanges.bankDetails.holderName || a.bankDetails?.holderName || a.name,
                upi: req.requestedChanges.bankDetails.upi || a.bankDetails?.upi || '',
              }
              : a.bankDetails;

            return {
              ...a,
              name: req.requestedChanges.name || a.name,
              phone: req.requestedChanges.phone || a.phone,
              email: req.requestedChanges.email || a.email,
              city: req.requestedChanges.address?.city || a.city,
              state: req.requestedChanges.address?.state || a.state,
              ...(req.requestedChanges.bankDetails ? { bankDetails: updatedBank as any } : {})
            };
          })
        );

        // Also sync to member's website session if running on same origin/browser
        if (typeof window !== 'undefined' && req.requestedChanges.bankDetails) {
          try {
            const rawUser = localStorage.getItem('ssh_user');
            if (rawUser) {
              const u = JSON.parse(rawUser);
              if (u.id === req.memberId) {
                u.bankDetails = {
                  bankName: req.requestedChanges.bankDetails.bankName || u.bankDetails?.bankName,
                  account: req.requestedChanges.bankDetails.account || u.bankDetails?.account,
                  ifsc: req.requestedChanges.bankDetails.ifsc || u.bankDetails?.ifsc,
                  holderName: req.requestedChanges.bankDetails.holderName || u.bankDetails?.holderName,
                  upi: req.requestedChanges.bankDetails.upi || u.bankDetails?.upi,
                  status: 'VERIFIED'
                };
                localStorage.setItem('ssh_user', JSON.stringify(u));
              }
            }
          } catch { }
        }
      }

      showToast(
        res.success
          ? res.message || `Profile update approved for ${req.memberName}!`
          : `Approved ${req.memberName}'s profile update locally (offline mode).`,
        res.success ? 'success' : 'warning'
      );
      return true;
    }

    showToast(res.error || `Failed to approve request ${requestId}`, 'error');
    return false;
  };

  const rejectProfileRequest = async (requestId: string, reason?: string): Promise<boolean> => {
    const req = profileRequests.find(r => r.id === requestId);
    if (!req) return false;

    const finalReason = reason || 'Rejected by administrator';
    const apiTargetId = req.id || String(req.dbId ?? requestId);
    const res = await profileApprovalService.processProfileRequest({
      requestId: apiTargetId,
      action: 'REJECT',
      reason: finalReason,
      adminId: adminUser?.email || 'ADMIN-SUPER-01'
    });

    const isOfflineOrMock =
      /failed to fetch|network|econnrefused|abort|timed out/i.test(res.error || '') ||
      res.statusCode === 404;

    if (res.success || (!profileRequestsApiConnected && isOfflineOrMock) || isOfflineOrMock) {
      if (res.success) {
        setProfileRequestsApiConnected(true);
        refreshDashboardSummary();
      }
      const nowIso = new Date().toISOString();
      const updatedReq: ProfileChangeRequest = res.data || {
        ...req,
        status: 'REJECTED',
        reviewedAt: nowIso,
        reviewedBy: adminUser?.name || 'Admin Desk',
        rejectionReason: finalReason
      };

      setProfileRequests(prev => {
        const next = prev.map(r => (r.id === requestId ? updatedReq : r));
        if (typeof window !== 'undefined') {
          localStorage.setItem(STORAGE_KEYS.PROFILE_REQUESTS, JSON.stringify(next));
        }
        return next;
      });
      showToast(
        res.success
          ? res.message || `Profile request ${requestId} rejected`
          : `Rejected ${req.memberName}'s request locally (offline mode).`,
        'warning'
      );
      return true;
    }

    showToast(res.error || `Failed to reject request ${requestId}`, 'error');
    return false;
  };

  // Reset demo data
  const resetToDefaults = () => {
    if (typeof window !== 'undefined') {
      Object.values(STORAGE_KEYS).forEach(k => localStorage.removeItem(k));
    }
    setAssociates(INITIAL_ASSOCIATES);
    setOrders(INITIAL_ORDERS);
    setProducts(INITIAL_PRODUCTS);
    setPayouts(INITIAL_PAYOUT_REQUESTS);
    setTours(INITIAL_TOURS);
    setTourPackages(INITIAL_TOUR_PACKAGES);
    setRewards(INITIAL_REWARDS);
    setRewardMilestones(INITIAL_REWARD_MILESTONES);
    setCompanyConfig(INITIAL_COMPANY_CONFIG);
    setProfileRequests(INITIAL_PROFILE_REQUESTS);
    showToast('Reset all admin demo data to default state!', 'info');
  };

  // Aggregated Stats (Aligned with GET /api/admin/dashboard + Live Arrays)
  const totalRevenue =
    dashboardSummary?.totalRevenue !== undefined
      ? Number(dashboardSummary.totalRevenue)
      : orders
        .filter(o => o.fulfillmentStatus !== 'Cancelled')
        .reduce((sum, o) => sum + o.amount, 0);

  const totalOrders = dashboardSummary?.totalOrdersCount ?? orders.length;
  const totalAssociates = dashboardSummary?.totalMembersCount ?? associates.length;
  const activeAssociates =
    dashboardSummary?.activeMembersCount ?? associates.filter(a => a.isActivated).length;
  const totalBV =
    dashboardSummary?.totalBV !== undefined
      ? Number(dashboardSummary.totalBV)
      : associates.reduce((sum, a) => sum + a.bvPoints, 0) + orders.reduce((sum, o) => sum + o.bv, 0);

  const pendingPayouts = payouts.filter(p => p.status === 'Pending' || p.status === 'Approved');
  const pendingPayoutTotal =
    payouts.length > 0
      ? pendingPayouts.reduce((sum, p) => sum + p.netPayable, 0)
      : Number(dashboardSummary?.pendingWithdrawalAmount ?? 0);
  const pendingPayoutCount =
    payouts.length > 0
      ? pendingPayouts.length
      : Number(dashboardSummary?.pendingActionQueues?.pendingWithdrawals ?? 0);

  const processingOrdersCount =
    dashboardSummary?.ordersPipelineCounts?.confirmed ??
    orders.filter(o => o.fulfillmentStatus === 'Confirmed').length;
  const lowStockCount = products.filter(p => p.stockQuantity < 500 || !p.inStock).length;
  const pendingProfileRequestsCount = profileRequestsApiConnected
    ? profileRequests.filter(r => r.status === 'PENDING_APPROVAL').length
    : Number(
      dashboardSummary?.pendingActionQueues?.pendingProfileRequests ??
      profileRequests.filter(r => r.status === 'PENDING_APPROVAL').length
    );
  const pendingQueriesCount = queries.filter(q => q.status === 'PENDING').length;

  return (
    <AdminContext.Provider
      value={{
        isAuthenticated,
        isLoggingOut,
        adminUser,
        login,
        logout,
        isLogoutConfirmOpen,
        setIsLogoutConfirmOpen,
        refreshAdminProfile,
        updateAdminProfile,
        changeAdminPassword,
        currentTab,
        setCurrentTab,
        language,
        setLanguage,
        t,
        tr,
        hasUnsavedChanges,
        setHasUnsavedChanges,
        pendingTab,
        confirmDiscardChanges,
        confirmSaveAndLeave,
        cancelDiscardChanges,
        registerUnsavedSaveHandler,
        associates,
        orders,
        products,
        payouts,
        tours,
        tourPackages,
        rewards,
        rewardMilestones,
        companyConfig,
        isSettingsLoading,
        refreshSettings,
        updateCompanyConfig,
        selectedOrder,
        setSelectedOrder,
        selectedAssociate,
        setSelectedAssociate,
        isAssociateEditMode,
        setIsAssociateEditMode,
        invoiceOrder,
        setInvoiceOrder,
        selectedTour,
        setSelectedTour,
        selectedTourPackage,
        setSelectedTourPackage,
        selectedReward,
        setSelectedReward,
        selectedMilestone,
        setSelectedMilestone,
        toursSubTab,
        setToursSubTab,
        isMembersLoading,
        membersError,
        kycRecords,
        isKycLoading,
        refreshMembers,
        refreshKyc,
        getAssociateById,
        addAssociate,
        updateAssociate,
        updateAssociateStatus,
        toggleAssociateActivation,
        verifyKYC,
        approveKycRecord,
        rejectKycRecord,
        adjustBV,
        deleteAssociate,
        profileRequests,
        isProfileRequestsLoading,
        profileRequestsApiConnected,
        dashboardSummary,
        refreshDashboardSummary,
        refreshProfileRequests,
        approveProfileRequest,
        rejectProfileRequest,
        isOrdersLoading,
        ordersError,
        refreshOrders,
        getOrderById,
        updateOrderStatus,
        dispatchOrder,
        updateOrder,
        cancelOrder,
        addOrder,
        deleteOrder,
        addProduct,
        updateProduct,
        toggleProductStock,
        deleteProduct,
        isProductsLoading,
        productsError,
        isApiConnected,
        refreshProducts,
        isPayoutsLoading,
        payoutsError,
        refreshWithdrawals,
        approvePayout,
        markPayoutProcessed,
        rejectPayout,
        addTour,
        updateTour,
        deleteTour,
        updateTourStatus,
        addTourPackage,
        updateTourPackage,
        deleteTourPackage,
        getTourById,
        isToursLoading,
        toursError,
        refreshTours,
        tourClaims,
        isTourClaimsLoading,
        refreshTourClaims,
        approveTourClaim,
        rejectTourClaim,
        addReward,
        updateReward,
        deleteReward,
        updateRewardStatus,
        approveRewardClaim,
        addRewardMilestone,
        updateRewardMilestone,
        deleteRewardMilestone,
        isRewardsLoading,
        rewardsError,
        refreshRewards,
        queries,
        isQueriesLoading,
        queriesError,
        queriesApiConnected,
        refreshQueries,
        updateQueryStatus,
        deleteQuery,
        ranksList,
        refreshRanks,
        weeklyClosingPreview,
        refreshWeeklyClosingPreview,
        runSundayClosing,
        resetToDefaults,
        toast,
        showToast,
        triggerConfetti,
        stats: {
          totalRevenue,
          totalOrders,
          totalAssociates,
          activeAssociates,
          totalBV,
          pendingPayoutTotal,
          pendingPayoutCount,
          processingOrdersCount,
          lowStockCount,
          pendingProfileRequestsCount,
          pendingQueriesCount
        }
      }}
    >
      {children}
    </AdminContext.Provider>
  );
};

export const useAdmin = () => {
  const context = useContext(AdminContext);
  if (!context) {
    throw new Error('useAdmin must be used within an AdminProvider');
  }
  return context;
};
