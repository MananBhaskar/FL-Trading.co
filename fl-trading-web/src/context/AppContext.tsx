'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import confetti from 'canvas-confetti';
import { PRODUCTS, COMPANY_INFO } from '../data/planData';
import { getBackendApiUrl } from '@/lib/backendUrl';
import { productService } from '@/services/products';
import { ProductItem } from '@/types/product';
import { api } from '@/lib/api';
import { resolveMemberRank } from '@/lib/rankUtils';
import { extractErrorMessage, normalizeThrownError } from '@/lib/errorUtils';
import { authService } from '@/services/auth';
import { orderService } from '@/services/orders';
import { walletService } from '@/services/wallet';
import { activationService } from '@/services/activationService';
import {
  AccountStatus,
  normalizeAccountStatus,
  evaluateRouteAccess,
  isFeatureUnlocked as checkFeatureUnlocked
} from '@/services/memberAccessService';

export interface ToastType {
  message: string;
  type: string;
  id: number;
}

export interface AppContextType {
  currentPage: string;
  setCurrentPage: (page: string, product?: any) => void;
  products: ProductItem[];
  companyInfo: typeof COMPANY_INFO;
  starterProduct: ProductItem;
  repurchaseProduct: ProductItem;
  isProductsLoading: boolean;
  refreshProducts: () => Promise<void>;
  selectedProduct: any;
  setSelectedProduct: React.Dispatch<React.SetStateAction<any>>;
  cart: any[];
  addToCart: (product: any, quantity?: number) => void;
  buyNow: (product: any, quantity?: number) => boolean;
  removeFromCart: (productId: string | number) => void;
  updateQuantity: (productId: string | number, delta: number) => void;
  clearCart: () => void;
  cartCount: number;
  cartSubtotal: number;
  cartMRP: number;
  cartTotalSavings: number;
  cartTotalBV: number;
  shippingCharge: number;
  cartGrandTotal: number;
  user: any;
  setUser: React.Dispatch<React.SetStateAction<any>>;
  accountStatus: AccountStatus;
  updateAccountStatus: (status: AccountStatus) => void;
  isLoggedIn: boolean;
  setIsLoggedIn: React.Dispatch<React.SetStateAction<boolean>>;
  login: (credentials: any) => Promise<boolean>;
  logout: () => void;
  authLoading: boolean;
  getLastAuthError: () => string | null;
  registerAssociate: (formData: any) => any;
  wallet: any;
  refreshWallet: () => Promise<void>;
  requestWithdrawal: (amount: number | string, withdrawalMode?: string) => boolean;
  orders: any[];
  lastOrder: any;
  placeOrder: (orderData: any) => any;
  toast: ToastType | null;
  showToast: (message: string, type?: string) => void;
  triggerConfetti: () => void;
  isUnlocked: (feature: any) => boolean;
}

const AppContext = createContext<AppContextType | null>(null);

export const AppProvider = ({ children }: { children: React.ReactNode }) => {
  const router = useRouter();
  const pathname = usePathname();

  // Navigation
  const [currentPage, setCurrentPage] = useState<string>('home');

  useEffect(() => {
    if (pathname) {
      const page = pathname === '/' ? 'home' : pathname.replace(/^\//, '');
      setCurrentPage(page);
    }
  }, [pathname]);

  const [products, setProducts] = useState<ProductItem[]>(PRODUCTS as any);
  const [companyInfo, setCompanyInfo] = useState<typeof COMPANY_INFO>(COMPANY_INFO);
  const [isProductsLoading, setIsProductsLoading] = useState<boolean>(true);

  const starterProduct = products.find((p) => p.isStarterKit || p.category === 'Starter Activation Kit') || products[0] || (PRODUCTS[0] as any);
  const repurchaseProduct = products.find((p) => !p.isStarterKit && p.category !== 'Starter Activation Kit') || products[1] || (PRODUCTS[1] as any);

  const refreshProducts = async () => {
    try {
      setIsProductsLoading(true);
      const res = await productService.getPublicProducts();
      if (res.success && res.data?.products && res.data.products.length > 0) {
        setProducts(res.data.products);
        if (res.data.starterKit) {
          setSelectedProduct(res.data.starterKit);
        }
      }
    } catch (err) {
      console.warn('Failed to fetch dynamic products:', err);
    } finally {
      setIsProductsLoading(false);
    }
  };

  const refreshCompanyInfo = async () => {
    try {
      const res = await fetch(getBackendApiUrl('/api/public/settings'), { cache: 'no-store' });
      if (!res.ok) return;
      const body = await res.json().catch(() => null);
      const data = body?.data && typeof body.data === 'object' ? body.data : null;
      if (!data) return;
      setCompanyInfo((prev) => ({
        ...prev,
        ...(data.name ? { name: String(data.name) } : {}),
        ...(data.tagline ? { tagline: String(data.tagline) } : {}),
        ...(data.productBrand ? { productBrand: String(data.productBrand) } : {}),
        ...(data.gstNumber ? { gstNumber: String(data.gstNumber).trim() } : {}),
        cin: '',
        ...(data.isoNumber ? { isoNumber: String(data.isoNumber) } : {}),
        ...(data.supportEmail ? { supportEmail: String(data.supportEmail) } : {}),
        ...(data.supportPhone ? { supportPhone: String(data.supportPhone) } : {}),
        ...(data.supportPhone2 !== undefined ? { supportPhone2: String(data.supportPhone2).trim() } : {}),
        ...(data.address ? { address: String(data.address) } : {}),
        ...(data.closingSchedule ? { closingSchedule: String(data.closingSchedule) } : {}),
        ...(data.withdrawalWindow ? { withdrawalWindow: String(data.withdrawalWindow) } : {}),
      }));
    } catch (err) {
      console.warn('Failed to fetch public company settings:', err);
    }
  };

  useEffect(() => {
    refreshProducts();
    refreshCompanyInfo();
  }, []);

  const [selectedProduct, setSelectedProduct] = useState<any>(PRODUCTS[0]);
  const [toast, setToast] = useState<ToastType | null>(null);
  const lastAuthErrorRef = React.useRef<string | null>(null);
  const getLastAuthError = () => lastAuthErrorRef.current;

  // Default User Template (Empty until hydrated from authenticated session / DB)
  const DEFAULT_USER = {
    id: '',
    name: '',
    email: '',
    phone: '',
    gender: '',
    rank: 'Unranked',
    level: 0,
    sponsorId: '',
    sponsorName: '',
    directCount: 0,
    teamSize: 0,
    bvPoints: 0,
    joinedDate: '',
    isActivated: false,
    status: 'Inactive',
    accountStatus: 'INACTIVE',
    pan: '',
    bankDetails: {
      account: '',
      ifsc: '',
      bankName: '',
      holderName: '',
      upi: '',
    },
  };

  // Cart State (Initialized empty to prevent hydration mismatch, hydrated in useEffect)
  const [cart, setCart] = useState<any[]>([]);

  // User Associate Profile (Default SSR state, hydrated from localStorage in useEffect)
  const [user, setUser] = useState<any>(DEFAULT_USER);

  // Authentication State (False on initial render, hydrated in useEffect)
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);

  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [mounted, setMounted] = useState<boolean>(false);
  const [accountStatus, setAccountStatus] = useState<AccountStatus>(() => normalizeAccountStatus(DEFAULT_USER));

  useEffect(() => {
    setAccountStatus(normalizeAccountStatus(user));
  }, [user]);

  const updateAccountStatus = (status: AccountStatus) => {
    setAccountStatus(status);
    setUser((prev: any) => ({
      ...prev,
      status: status === 'ACTIVE' ? 'Active' : (status === 'PENDING' ? 'Pending Verification' : 'Inactive'),
      accountStatus: status,
      isActivated: status === 'ACTIVE',
    }));
    if (typeof window !== 'undefined' && user?.id) {
      localStorage.setItem(`ssh_account_status_${user.id}`, status);
    }
  };

  const isUnlocked = (feature: any) => {
    return checkFeatureUnlocked(user, feature);
  };

  useEffect(() => {
    setMounted(true);
    const restoreSession = async () => {
      if (typeof window !== 'undefined') {
        // Hydrate cart from localStorage
        try {
          const savedCart = localStorage.getItem('ssh_cart');
          if (savedCart) setCart(JSON.parse(savedCart));
        } catch (e) {
          console.error(e);
        }

        // Hydrate user profile from localStorage (skip legacy dummy seed profile)
        let hasValidCachedUser = false;
        try {
          const savedUser = localStorage.getItem('ssh_user');
          if (savedUser) {
            const parsed = JSON.parse(savedUser);
            if (parsed?.id && parsed.id !== 'SSH-849204') {
              const override = localStorage.getItem(`ssh_account_status_${parsed.id}`);
              if (override && ['INACTIVE', 'PENDING', 'ACTIVE'].includes(override)) {
                parsed.accountStatus = override;
                parsed.isActivated = override === 'ACTIVE';
                parsed.status = override === 'ACTIVE' ? 'Active' : (override === 'PENDING' ? 'Pending Verification' : 'Inactive');
              }
              setUser(parsed);
              setAccountStatus(normalizeAccountStatus(parsed));
              hasValidCachedUser = true;
            } else if (parsed?.id === 'SSH-849204') {
              localStorage.removeItem('ssh_user');
              localStorage.removeItem('ssh_auth_token');
              localStorage.removeItem('ssh_isLoggedIn');
            }
          }
        } catch (e) {
          console.error(e);
        }

        // Hydrate wallet from localStorage
        try {
          const savedWallet = localStorage.getItem('ssh_wallet');
          if (savedWallet) setWallet(JSON.parse(savedWallet));
        } catch (e) {
          console.error(e);
        }

        // Hydrate orders from localStorage
        try {
          const savedOrders = localStorage.getItem('ssh_orders');
          if (savedOrders) setOrders(JSON.parse(savedOrders));
        } catch (e) {
          console.error(e);
        }

        const token = localStorage.getItem('ssh_auth_token');
        const savedAuth = localStorage.getItem('ssh_isLoggedIn');
        if (savedAuth === 'true' && hasValidCachedUser && token) {
          setIsLoggedIn(true);
        }
        if (token && savedAuth === 'true') {
          try {
            const meRes = await authService.getMe();
            if (meRes.success && meRes.member) {
              const meStatus = normalizeAccountStatus(meRes.member);
              const resolvedMeRank = resolveMemberRank({
                isInactive: meStatus !== 'ACTIVE',
                rankName: meRes.member.rank,
                directCount: meRes.member.directCount,
              });
              const syncedMember = {
                ...meRes.member,
                accountStatus: meStatus,
                isActivated: meStatus === 'ACTIVE',
                status: meStatus === 'ACTIVE' ? 'Active' : (meStatus === 'PENDING' ? 'Pending Verification' : 'Inactive'),
                rank: resolvedMeRank.displayTitle,
                level: resolvedMeRank.level,
              };
              setUser(syncedMember);
              setAccountStatus(meStatus);
              setIsLoggedIn(true);
              if (typeof window !== 'undefined') {
                localStorage.setItem('ssh_user', JSON.stringify(syncedMember));
                if (syncedMember.id) {
                  localStorage.setItem(`ssh_account_status_${syncedMember.id}`, meStatus);
                }
              }
            } else if ((meRes as any).unauthorized) {
              localStorage.removeItem('ssh_auth_token');
              localStorage.removeItem('ssh_user');
              localStorage.removeItem('ssh_wallet');
              localStorage.removeItem('ssh_orders');
              localStorage.setItem('ssh_isLoggedIn', 'false');
              setUser(DEFAULT_USER);
              setIsLoggedIn(false);
            }
          } catch (e) {
            // Keep local state if network temporarily unreachable
          }
        }
      }
      setAuthLoading(false);
    };

    restoreSession();
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined' && mounted) {
      localStorage.setItem('ssh_isLoggedIn', String(isLoggedIn));
    }
  }, [isLoggedIn, mounted]);

  // Centralized Route Guard & Access Control
  useEffect(() => {
    if (!mounted || authLoading || !pathname) return;

    const evaluation = evaluateRouteAccess(user, isLoggedIn, pathname);
    if (!evaluation.allowed && evaluation.redirectPath) {
      if (evaluation.reason && evaluation.showWarning) {
        showToast(evaluation.reason, 'info');
      }
      router.replace(evaluation.redirectPath);
    }
  }, [mounted, authLoading, pathname, isLoggedIn, user, router]);

  // Default Wallet Template (Zeroed until loaded from DB)
  const DEFAULT_WALLET = {
    balance: 0,
    generationIncome: 0,
    rankMilestonePool: 0,
    repurchaseBVIncome: 0,
    totalEarned: 0,
    totalWithdrawn: 0,
    pendingWithdrawal: 0,
    transactions: [],
  };

  // Default Orders Template (Empty until loaded from DB)
  const DEFAULT_ORDERS: any[] = [];

  // Wallet State (Default SSR state, hydrated from localStorage in useEffect)
  const [wallet, setWallet] = useState<any>(DEFAULT_WALLET);

  // Orders State (Default SSR state, hydrated from localStorage in useEffect)
  const [orders, setOrders] = useState<any[]>(DEFAULT_ORDERS);

  const [lastOrder, setLastOrder] = useState<any | null>(null);

  // Sync to localStorage
  useEffect(() => {
    if (typeof window !== 'undefined' && mounted) {
      localStorage.setItem('ssh_cart', JSON.stringify(cart));
    }
  }, [cart, mounted]);

  // Keep cached cart item prices, MRP, and metadata synced with the latest live catalog
  useEffect(() => {
    if (!mounted || isProductsLoading || !products || products.length === 0) return;
    setCart((prev: any[]) => {
      if (!prev || prev.length === 0) return prev;
      let changed = false;
      const updated = prev.map((item: any) => {
        const latest = products.find(
          (p: any) =>
            String(p.id) === String(item.id) ||
            (p.dbId !== undefined && item.dbId !== undefined && String(p.dbId) === String(item.dbId)) ||
            (p.sku && item.sku && String(p.sku) === String(item.sku))
        );
        if (!latest) return item;
        if (
          Number(item.price) !== Number(latest.price) ||
          Number(item.mrp) !== Number(latest.mrp) ||
          Number(item.bv) !== Number(latest.bv) ||
          item.name !== latest.name ||
          item.tagline !== latest.tagline ||
          String(item.dbId ?? '') !== String(latest.dbId ?? '') ||
          String(item.sku ?? '') !== String(latest.sku ?? '')
        ) {
          changed = true;
          return {
            ...item,
            ...latest,
            quantity: item.quantity,
          };
        }
        return item;
      });
      return changed ? updated : prev;
    });
  }, [products, isProductsLoading, mounted, cart.length]);

  useEffect(() => {
    if (typeof window !== 'undefined' && mounted) {
      localStorage.setItem('ssh_user', JSON.stringify(user));
    }
  }, [user, mounted]);

  useEffect(() => {
    if (typeof window !== 'undefined' && mounted) {
      localStorage.setItem('ssh_wallet', JSON.stringify(wallet));
    }
  }, [wallet, mounted]);

  useEffect(() => {
    if (typeof window !== 'undefined' && mounted) {
      localStorage.setItem('ssh_orders', JSON.stringify(orders));
    }
  }, [orders, mounted]);

  // Toast Helper
  const showToast = (message: string, type: string = 'success') => {
    setToast({ message, type, id: Date.now() });
    setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  // Trigger celebratory confetti
  const triggerConfetti = () => {
    try {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
      });
    } catch (e) {
      console.log(e);
    }
  };

  // Cart operations
  const addToCart = (product: any, quantity: number = 1) => {
    if (!isLoggedIn) {
      showToast('Please register for free or log in to add items to your cart.', 'info');
      navigateTo('register');
      return;
    }
    const isStarterPack = product.id === 'skyfee-starter-kit' || product.isStarterKit;
    const finalQty = (accountStatus !== 'ACTIVE' && isStarterPack) ? 1 : quantity;

    setCart((prev: any[]) => {
      const existing = prev.find((item: any) => item.id === product.id);
      if (existing) {
        if (accountStatus !== 'ACTIVE' && isStarterPack) {
          showToast('Activation Kit is limited to 1 pack for unactivated associates.', 'info');
          return prev;
        }
        return prev.map((item: any) =>
          String(item.id) === String(product.id)
            ? { ...item, ...product, quantity: item.quantity + finalQty }
            : item
        );
      }
      return [...prev, { ...product, quantity: finalQty }];
    });
    showToast(`Added ${finalQty} × ${product.name} to cart!`, 'success');
  };

  const buyNow = (product: any, quantity: number = 1): boolean => {
    if (!isLoggedIn) {
      showToast('Please register for free or log in to order products.', 'info');
      navigateTo('register');
      return false;
    }
    const isStarterPack = product.id === 'skyfee-starter-kit' || product.isStarterKit;
    const finalQty = (accountStatus !== 'ACTIVE' && isStarterPack) ? 1 : Math.max(1, quantity);
    const singleCart = [{ ...product, quantity: finalQty }];
    setCart(singleCart);
    if (typeof window !== 'undefined') {
      localStorage.setItem('ssh_cart', JSON.stringify(singleCart));
    }
    return true;
  };

  const removeFromCart = (productId: string | number) => {
    setCart((prev: any[]) => prev.filter((item: any) => item.id !== productId));
    showToast('Item removed from cart', 'info');
  };

  const updateQuantity = (productId: string | number, delta: number) => {
    const isStarterPack = productId === 'skyfee-starter-kit';
    if (accountStatus !== 'ACTIVE' && isStarterPack && delta > 0) {
      showToast('Activation Kit quantity is fixed to 1 pack per associate.', 'info');
      return;
    }
    setCart((prev: any[]) =>
      prev
        .map((item: any) => {
          if (item.id === productId) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter((item: any): item is any => Boolean(item))
    );
  };

  const clearCart = () => {
    setCart([]);
  };

  // Cart totals calculation
  const cartSubtotal = cart.reduce((sum: number, item: any) => sum + item.price * item.quantity, 0);
  const cartMRP = cart.reduce((sum: number, item: any) => sum + (item.mrp || item.price * 1.1) * item.quantity, 0);
  const cartTotalSavings = Math.max(0, cartMRP - cartSubtotal);
  const cartTotalBV = cart.reduce(
    (sum: number, item: any) => sum + Math.max(0, Number(item.bv) || 0) * item.quantity,
    0
  );
  const shippingCharge = 0;
  const cartGrandTotal = cartSubtotal;
  const cartCount = cart.reduce((sum: number, item: any) => sum + item.quantity, 0);

  // Login Member Session
  const login = async (credentials: any) => {
    lastAuthErrorRef.current = null;
    try {
      const res = await authService.login(credentials);

      // Admin Portal Redirection Handler
      if (res.isAdmin) {
        showToast(res.message || 'Super Admin authorized! Redirecting to Admin Portal...', 'success');
        triggerConfetti();
        if (typeof window !== 'undefined') {
          // Clear any associate session to avoid route guard conflicts
          localStorage.removeItem('ssh_isLoggedIn');
          setIsLoggedIn(false);
          localStorage.setItem('ssh_admin_auth', 'true');
          const adminUserData = res.member || {
            email: 'admin@sshealthcare.in',
            name: 'Rajesh Verma',
            role: 'Super Admin • Founder Desk',
          };
          localStorage.setItem('ssh_admin_user', JSON.stringify(adminUserData));

          const isLocalhost = typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
          const defaultAdminUrl = isLocalhost
            ? `${window.location.protocol}//${window.location.hostname}:3001`
            : 'https://ss-health-care-admin.vercel.app';
          const adminUrl = (process.env.NEXT_PUBLIC_ADMIN_URL || defaultAdminUrl).replace(/\/$/, '');
          const userParam = encodeURIComponent(JSON.stringify(adminUserData));
          const websiteParam = encodeURIComponent(window.location.origin);
          const target = `${adminUrl}?auth=true&user=${userParam}&token=${res.token || ''}&websiteUrl=${websiteParam}`;

          window.location.replace(target);
        }
        return true;
      }

      if (res.success && res.token) {
        if (typeof window !== 'undefined') {
          localStorage.setItem('ssh_auth_token', res.token);
          localStorage.setItem('ssh_isLoggedIn', 'true');
        }
        setIsLoggedIn(true);

        // Always trust live backend activation status on login (overwrite any stale localStorage cache)
        const targetStatus: AccountStatus = normalizeAccountStatus(res.member);

        const isFirst = Boolean(
          res.isFirstLogin ||
          targetStatus === 'INACTIVE' ||
          (typeof window !== 'undefined' && res.member?.id && localStorage.getItem(`ssh_has_visited_${res.member.id}`) !== 'true')
        );

        const resolvedLoginRank = resolveMemberRank({
          isInactive: targetStatus !== 'ACTIVE',
          rankName: res.member?.rank,
          directCount: res.member?.directCount,
        });

        const memberData = {
          ...(res.member || user),
          accountStatus: targetStatus,
          isActivated: targetStatus === 'ACTIVE',
          status: targetStatus === 'ACTIVE' ? 'Active' : (targetStatus === 'PENDING' ? 'Pending Verification' : 'Inactive'),
          rank: resolvedLoginRank.displayTitle,
          level: resolvedLoginRank.level,
          isFirstLogin: isFirst,
        };

        setUser(memberData);
        setAccountStatus(targetStatus);

        if (typeof window !== 'undefined') {
          localStorage.setItem('ssh_user', JSON.stringify(memberData));
          localStorage.setItem(`ssh_account_status_${memberData.id}`, targetStatus);
        }

        const welcomeToast = res.message || (isFirst ? `Welcome, ${memberData.name}!` : `Welcome back, ${memberData.name}!`);
        showToast(welcomeToast, 'success');
        triggerConfetti();

        navigateTo('dashboard');
        return true;
      } else {
        const msg = extractErrorMessage(res, 'Invalid login credentials. Please check your Associate ID / Email and password.');
        lastAuthErrorRef.current = msg;
        showToast(msg, 'error');
        return false;
      }
    } catch (e: any) {
      const msg = normalizeThrownError(e, 'Unable to reach authentication service.');
      lastAuthErrorRef.current = msg;
      showToast(msg, 'error');
      return false;
    }
  };

  // Logout Member Session
  const logout = async () => {
    try {
      await authService.logout();
    } catch (e) {
      // ignore network error
    }
    if (typeof window !== 'undefined') {
      localStorage.removeItem('ssh_auth_token');
      localStorage.removeItem('ssh_user');
      localStorage.removeItem('ssh_wallet');
      localStorage.removeItem('ssh_orders');
      localStorage.setItem('ssh_isLoggedIn', 'false');
    }
    setUser(DEFAULT_USER);
    setWallet(DEFAULT_WALLET);
    setOrders(DEFAULT_ORDERS);
    setLastOrder(null);
    setAccountStatus('INACTIVE');
    setIsLoggedIn(false);
    showToast('Logged out of associate session securely.', 'info');
    navigateTo('login');
  };

  // Register New Associate
  const registerAssociate = async (formData: any) => {
    lastAuthErrorRef.current = null;
    try {
      const res = await authService.register(formData);
      if (res.success && res.token && res.member) {
        if (typeof window !== 'undefined') {
          localStorage.setItem('ssh_auth_token', res.token);
          localStorage.setItem('ssh_isLoggedIn', 'true');
          localStorage.setItem('ssh_user', JSON.stringify(res.member));
          localStorage.setItem(`ssh_account_status_${res.member.id}`, 'INACTIVE');
        }
        setUser(res.member);
        setAccountStatus('INACTIVE');
        setIsLoggedIn(true);
        showToast(`Congratulations ${res.member.name}! Free Registration successful with ID: ${res.member.id}. Please activate your ID to unlock member features.`, 'success');
        triggerConfetti();
        navigateTo('activation');
        return res.member.id;
      } else {
        const msg = extractErrorMessage(res, 'Registration failed. Please check your details and try again.');
        lastAuthErrorRef.current = msg;
        showToast(msg, 'error');
        return '';
      }
    } catch (e: any) {
      const msg = normalizeThrownError(e, 'Registration service unavailable. Please check your network and try again.');
      lastAuthErrorRef.current = msg;
      showToast(msg, 'error');
      return '';
    }
  };

  // Request Payout Withdrawal
  const requestWithdrawal = (amount: number | string, withdrawalMode: string = 'UPI') => {
    if (accountStatus !== 'ACTIVE') {
      showToast('Activation Required: Please purchase your ₹1,500 Starter Kit to unlock payout withdrawals.', 'warning');
      navigateTo('activation');
      return false;
    }

    const numAmount = Number(amount);
    if (!numAmount || numAmount <= 0) {
      showToast('Please enter a valid withdrawal amount.', 'error');
      return false;
    }
    if (numAmount > wallet.balance) {
      showToast('Insufficient available wallet balance.', 'error');
      return false;
    }

    const newTxn = {
      id: `TXN-WTH-${Math.floor(1000 + Math.random() * 9000)}`,
      date: 'Just now',
      type: 'Debit',
      title: `Bank Payout Settlement (${withdrawalMode})`,
      amount: -numAmount,
      status: 'Processing (Sunday Midnight Closing Window)',
    };

    setWallet((prev: any) => ({
      ...prev,
      balance: prev.balance - numAmount,
      pendingWithdrawal: prev.pendingWithdrawal + numAmount,
      totalWithdrawn: prev.totalWithdrawn + numAmount,
      transactions: [newTxn, ...prev.transactions],
    }));

    showToast(`Withdrawal request of ₹${numAmount.toLocaleString('en-IN')} submitted successfully!`, 'success');
    return true;
  };

  const refreshWallet = async () => {
    try {
      const res = await walletService.getWalletData();
      if (res.success && res.data?.walletOverview) {
        const ov = res.data.walletOverview;
        setWallet((prev: any) => ({
          ...prev,
          balance: ov.availableWithdrawal ?? prev.balance ?? 0,
          pendingWithdrawal: ov.pendingPayout ?? prev.pendingWithdrawal ?? 0,
          totalEarned: ov.totalEarned ?? prev.totalEarned ?? 0,
          totalWithdrawn: ov.totalWithdrawn ?? prev.totalWithdrawn ?? 0,
          transactions: res.data.recentTransactions || prev.transactions || [],
        }));
      }
    } catch (e) {
      console.warn('Wallet refresh note:', e);
    }
  };

  // Place Order / Checkout
  const placeOrder = (orderData: any) => {
    const serverOrder = orderData?.serverOrder;
    const orderNum =
      serverOrder?.orderId ||
      serverOrder?.orderNumber ||
      orderData?.orderId ||
      `FLT-ORD-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const invoiceNum =
      serverOrder?.invoiceNo ||
      orderData?.invoiceNo ||
      `INV-FLT-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;

    const newOrder = {
      orderId: orderNum,
      invoiceNo: invoiceNum,
      date:
        serverOrder?.date ||
        new Date().toLocaleString('en-IN', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        }),
      items: [...cart],
      amount: serverOrder?.amount ?? cartGrandTotal,
      bv: serverOrder?.bv ?? cartTotalBV,
      paymentMethod: orderData.paymentMethod || 'UPI Instant',
      paymentStatus: serverOrder?.paymentStatus || 'Paid',
      fulfillmentStatus: serverOrder?.fulfillmentStatus || 'Confirmed - Packaging in Progress',
      trackingNo: serverOrder?.trackingNo || `DTDC${Math.floor(100000000 + Math.random() * 900000000)}IN`,
      shippingAddress: orderData.shippingAddress,
      gstin: companyInfo.gstNumber || '03BLNPS9785B1ZM',
      taxBreakdown: {
        cgst: 0,
        sgst: 0,
        taxableAmount: cartSubtotal,
      },
    };

    // Business Rule: Starter Kit activation vs standard repurchase
    const hasStarterKit = cart.some(
      (item: any) =>
        item.id === 'skyfee-starter-kit' ||
        item.isStarterKit ||
        item.name?.toLowerCase().includes('starter') ||
        item.name?.toLowerCase().includes('activation')
    );
    const isUserActive = accountStatus === 'ACTIVE';
    const effectiveBV = isUserActive && !hasStarterKit ? cartTotalBV : 0;

    newOrder.bv = effectiveBV;

    if (hasStarterKit) {
      // Activating the account upon payment of the activation pack!
      updateAccountStatus('ACTIVE');
      setUser((prev: any) => ({
        ...prev,
        isActivated: true,
        accountStatus: 'ACTIVE',
        status: 'Active',
        rank: prev?.rank && !prev.rank.includes('Registered') && !prev.rank.toLowerCase().includes('associate') ? prev.rank : 'Unranked',
        bvPoints: prev?.bvPoints || 0,
      }));

      if (typeof window !== 'undefined' && user?.id) {
        localStorage.setItem(`ssh_account_status_${user.id}`, 'ACTIVE');
      }

      // Record activation order via activationService for tracking & admin desk
      try {
        if (user?.id) {
          activationService.simulateBackendApproval(user.id, newOrder.orderId);
        }
      } catch (err) {
        console.warn('Activation sync note:', err);
      }

      showToast(`🎉 Congratulations! Order #${orderNum} Placed & Account ACTIVATED! All associate features unlocked.`, 'success');
    } else if (isUserActive) {
      setUser((prev: any) => ({
        ...prev,
        bvPoints: (prev.bvPoints || 0) + cartTotalBV,
      }));
      showToast(`Order #${orderNum} Placed Successfully!`, 'success');
    } else {
      showToast(`Order #${orderNum} Placed! (Associate inactive: BV points and rewards remain locked until starter kit activation)`, 'info');
    }

    setOrders((prev: any[]) => [newOrder, ...prev]);
    setLastOrder(newOrder);
    clearCart();
    triggerConfetti();

    // Persist to server / database via order service unless caller already completed server checkout
    if (!orderData?.skipRemoteCreate) {
      orderService.createOrder(newOrder).catch((err) => {
        console.warn('Order async sync notice:', err?.message);
      });
    }

    navigateTo('order-success');
    return newOrder;
  };

  // Navigate with router push & smooth route start event
  const navigateTo = (page: string, product: any = null) => {
    if (product) setSelectedProduct(product);
    setCurrentPage(page);
    const target = page === 'home' ? '/' : (page.startsWith('/') ? page : `/${page}`);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('app:navigation-start'));
    }
    router.push(target);
  };

  return (
    <AppContext.Provider
      value={{
        currentPage,
        setCurrentPage: navigateTo,
        products,
        companyInfo,
        starterProduct,
        repurchaseProduct,
        isProductsLoading,
        refreshProducts,
        selectedProduct,
        setSelectedProduct,
        cart,
        addToCart,
        buyNow,
        removeFromCart,
        updateQuantity,
        clearCart,
        cartCount,
        cartSubtotal,
        cartMRP,
        cartTotalSavings,
        cartTotalBV,
        shippingCharge,
        cartGrandTotal,
        user,
        setUser,
        accountStatus,
        updateAccountStatus,
        isUnlocked,
        isLoggedIn,
        setIsLoggedIn,
        login,
        logout,
        authLoading,
        getLastAuthError,
        registerAssociate,
        wallet,
        refreshWallet,
        requestWithdrawal,
        orders,
        lastOrder,
        placeOrder,
        toast,
        showToast,
        triggerConfetti,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = (): AppContextType => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
