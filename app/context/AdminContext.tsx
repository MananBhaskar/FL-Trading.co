'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import confetti from 'canvas-confetti';
import {
  INITIAL_COMPANY_CONFIG,
  INITIAL_PRODUCTS,
  INITIAL_ASSOCIATES,
  INITIAL_ORDERS,
  INITIAL_PAYOUT_REQUESTS,
  INITIAL_TOURS,
  INITIAL_TOUR_PACKAGES,
  INITIAL_REWARDS,
  INITIAL_REWARD_MILESTONES
} from '../data/adminData';
import {
  Associate,
  Order,
  ProductItem,
  PayoutRequest,
  TourQualification,
  TourPackage,
  FastTrackRewardClaim,
  PhysicalRewardMilestone,
  CompanyConfig,
  RankType
} from '../types';
import { productService } from '../services/productService';
import { tourService } from '../services/tourService';
import { rewardService } from '../services/rewardService';

export interface AdminUser {
  id?: string;
  email: string;
  name: string;
  role: string;
  phone?: string;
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
  adminUser: AdminUser | null;
  login: (email: string, pass: string) => boolean;
  logout: () => void;
  isLogoutConfirmOpen: boolean;
  setIsLogoutConfirmOpen: (open: boolean) => void;
  updateAdminProfile: (updates: Partial<AdminUser>) => void;

  currentTab: string;
  setCurrentTab: (tab: string) => void;
  associates: Associate[];
  orders: Order[];
  products: ProductItem[];
  payouts: PayoutRequest[];
  tours: TourQualification[];
  tourPackages: TourPackage[];
  rewards: FastTrackRewardClaim[];
  rewardMilestones: PhysicalRewardMilestone[];
  companyConfig: CompanyConfig;
  updateCompanyConfig: (cfg: Partial<CompanyConfig>) => void;

  // Selection
  selectedOrder: Order | null;
  setSelectedOrder: (order: Order | null) => void;
  selectedAssociate: Associate | null;
  setSelectedAssociate: (assoc: Associate | null) => void;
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

  // Actions - Associates
  addAssociate: (data: Partial<Associate>) => void;
  updateAssociate: (id: string, data: Partial<Associate>) => void;
  toggleAssociateActivation: (id: string) => void;
  verifyKYC: (id: string, status: 'Verified' | 'Rejected') => void;
  adjustBV: (id: string, delta: number) => void;
  deleteAssociate: (id: string) => void;

  // Actions - Orders
  updateOrderStatus: (orderId: string, status: Order['fulfillmentStatus'], courier?: string, tracking?: string) => void;
  cancelOrder: (orderId: string) => void;
  addOrder: (order: Partial<Order>) => void;

  // Actions - Products
  isProductsLoading: boolean;
  productsError: string | null;
  isApiConnected: boolean;
  refreshProducts: () => Promise<void>;
  addProduct: (product: Partial<ProductItem>) => Promise<boolean>;
  updateProduct: (id: string, updates: Partial<ProductItem>) => Promise<boolean>;
  toggleProductStock: (id: string) => Promise<boolean>;
  deleteProduct: (id: string) => Promise<boolean>;

  // Actions - Payouts
  approvePayout: (id: string) => void;
  markPayoutProcessed: (id: string, utrNumber: string) => void;
  rejectPayout: (id: string, reason: string) => void;

  // Actions - Tours & Rewards
  isToursLoading: boolean;
  toursError: string | null;
  refreshTours: () => Promise<void>;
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
  deleteReward: (id: string) => void;
  updateRewardStatus: (id: string, status: FastTrackRewardClaim['status'], courierDetails?: string) => void;
  addRewardMilestone: (data: Partial<PhysicalRewardMilestone>) => void;
  updateRewardMilestone: (id: string, updates: Partial<PhysicalRewardMilestone>) => void;
  deleteRewardMilestone: (id: string) => void;

  // Weekly Closing
  runSundayClosing: () => void;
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
  };
}

const AdminContext = createContext<AdminContextType | null>(null);

const STORAGE_KEYS = {
  AUTH: 'ssh_admin_auth',
  USER: 'ssh_admin_user',
  ASSOCIATES: 'ssh_admin_associates',
  ORDERS: 'ssh_admin_orders',
  PRODUCTS: 'ssh_admin_products',
  PAYOUTS: 'ssh_admin_payouts',
  TOURS: 'ssh_admin_tours',
  TOUR_PACKAGES: 'ssh_admin_tour_packages',
  REWARDS: 'ssh_admin_rewards',
  REWARD_MILESTONES: 'ssh_admin_reward_milestones',
  CONFIG: 'ssh_admin_config'
};

export const AdminProvider = ({ children }: { children: ReactNode }) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(true);
  const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState<boolean>(false);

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

  const [currentTab, setCurrentTab] = useState<string>('dashboard');
  const [toast, setToast] = useState<Toast | null>(null);

  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [selectedAssociate, setSelectedAssociate] = useState<Associate | null>(null);
  const [invoiceOrder, setInvoiceOrder] = useState<Order | null>(null);
  const [selectedTour, setSelectedTour] = useState<TourQualification | null>(null);
  const [selectedTourPackage, setSelectedTourPackage] = useState<TourPackage | null>(null);
  const [selectedReward, setSelectedReward] = useState<FastTrackRewardClaim | null>(null);
  const [selectedMilestone, setSelectedMilestone] = useState<PhysicalRewardMilestone | null>(null);
  const [toursSubTab, setToursSubTab] = useState<'tours' | 'rewards'>('tours');

  const login = (email: string, pass: string): boolean => {
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedPass = pass.trim();

    if (
      (trimmedEmail === 'admin@sshealthcare.in' ||
        trimmedEmail === 'founder@sshealthcare.in' ||
        trimmedEmail === 'admin') &&
      (trimmedPass === 'admin123' || trimmedPass === 'admin' || trimmedPass === 'sshealthcare')
    ) {
      const user: AdminUser = {
        email: trimmedEmail.includes('@') ? trimmedEmail : 'admin@sshealthcare.in',
        name: 'Rajesh Verma',
        role: 'Super Admin • Founder Desk',
        loginTime: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
      };
      setIsAuthenticated(true);
      setAdminUser(user);
      if (typeof window !== 'undefined') {
        localStorage.setItem(STORAGE_KEYS.AUTH, 'true');
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
      }
      showToast('Welcome back, Rajesh Verma! Secure session authorized.', 'success');
      triggerConfetti();
      return true;
    }

    showToast('Invalid credentials. Use demo: admin@sshealthcare.in / admin123', 'error');
    return false;
  };

  const logout = () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(STORAGE_KEYS.AUTH);
      localStorage.removeItem('ssh_user');
      window.location.assign('/login');
    }
    showToast('Admin session closed. Redirecting to website login...', 'info');
  };

  const updateAdminProfile = (updates: Partial<AdminUser>) => {
    setAdminUser(prev => {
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
      const updated: AdminUser = {
        ...base,
        ...updates,
        address: {
          ...base.address,
          ...(updates.address || {})
        }
      };
      if (typeof window !== 'undefined') {
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(updated));
      }
      return updated;
    });
    showToast('Admin profile updated successfully!', 'success');
  };

  // Load Initial State with localStorage and check website data integration
  const [associates, setAssociates] = useState<Associate[]>(() => {
    if (typeof window === 'undefined') return INITIAL_ASSOCIATES;
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ASSOCIATES);
      if (saved) return JSON.parse(saved);

      // Check if website user exists in localStorage
      const websiteUser = localStorage.getItem('ssh_user');
      if (websiteUser) {
        const parsed = JSON.parse(websiteUser);
        const exists = INITIAL_ASSOCIATES.some(a => a.id === parsed.id);
        if (!exists && parsed.id) {
          const newAssoc: Associate = {
            id: parsed.id,
            name: parsed.name || 'Associate',
            email: parsed.email || '',
            phone: parsed.phone || '',
            gender: parsed.gender || 'Female',
            rank: (parsed.rank || 'Star') as RankType,
            sponsorId: parsed.sponsorId || 'SSH-10001 (Founder Desk)',
            sponsorName: parsed.sponsorName || 'Rajesh Verma',
            directCount: parsed.directCount || 0,
            teamSize: parsed.teamSize || 0,
            bvPoints: parsed.bvPoints || 100,
            joinedDate: parsed.joinedDate || new Date().toLocaleDateString('en-IN'),
            isActivated: parsed.isActivated ?? true,
            kycStatus: 'Verified',
            pan: parsed.pan || 'ABCPS1234F',
            bankDetails: parsed.bankDetails || {
              account: '',
              ifsc: '',
              bankName: 'HDFC Bank',
              holderName: parsed.name
            }
          };
          return [newAssoc, ...INITIAL_ASSOCIATES];
        }
      }
    } catch (e) {
      console.error(e);
    }
    return INITIAL_ASSOCIATES;
  });

  const normalizeOrder = (o: Order): Order => {
    const rawStatus = String(o.fulfillmentStatus || '');
    if (rawStatus.toLowerCase().startsWith('confirmed')) {
      return { ...o, fulfillmentStatus: 'Confirmed' };
    }
    return o;
  };

  const [orders, setOrders] = useState<Order[]>(() => {
    if (typeof window === 'undefined') return INITIAL_ORDERS;
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ORDERS);
      if (saved) {
        const parsed: Order[] = JSON.parse(saved);
        const combined = parsed.map(normalizeOrder);
        for (const o of INITIAL_ORDERS) {
          if (!combined.some(item => item.orderId === o.orderId)) {
            combined.unshift(o);
          }
        }
        return combined;
      }

      // Check if website orders exist in localStorage
      const websiteOrders = localStorage.getItem('ssh_orders');
      if (websiteOrders) {
        const parsed: Order[] = JSON.parse(websiteOrders);
        const combined = parsed.map(normalizeOrder);
        for (const o of INITIAL_ORDERS) {
          if (!combined.some(item => item.orderId === o.orderId)) {
            combined.push(o);
          }
        }
        return combined;
      }
    } catch (e) {
      console.error(e);
    }
    return INITIAL_ORDERS;
  });

  const [products, setProducts] = useState<ProductItem[]>(() => {
    if (typeof window === 'undefined') return INITIAL_PRODUCTS;
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return INITIAL_PRODUCTS;
  });

  const [isProductsLoading, setIsProductsLoading] = useState<boolean>(false);
  const [productsError, setProductsError] = useState<string | null>(null);
  const [isApiConnected, setIsApiConnected] = useState<boolean>(false);

  const refreshProducts = async () => {
    setIsProductsLoading(true);
    setProductsError(null);
    try {
      const res = await productService.getProducts();
      if (res.success && res.data?.products && res.data.products.length > 0) {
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
    if (typeof window === 'undefined') return INITIAL_TOURS;
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.TOURS);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return INITIAL_TOURS;
  });

  const [tourPackages, setTourPackages] = useState<TourPackage[]>(() => {
    if (typeof window === 'undefined') return INITIAL_TOUR_PACKAGES;
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.TOUR_PACKAGES);
      if (saved) {
        const parsed: TourPackage[] = JSON.parse(saved);
        // If saved data is corrupt or carries legacy 'Product Stock' / skyfee pad images, reset to INITIAL_TOUR_PACKAGES
        const hasLegacyArtifacts = parsed.some(
          pkg =>
            !pkg.highlights ||
            (pkg.tourType && pkg.tourType.toLowerCase() === 'product stock') ||
            (pkg.image && (pkg.image.includes('skyfee') || pkg.image.includes('product.jpg'))) ||
            (pkg.teamNeeded && pkg.teamNeeded.includes('Associates'))
        );

        if (hasLegacyArtifacts || parsed.length < INITIAL_TOUR_PACKAGES.length) {
          localStorage.setItem(STORAGE_KEYS.TOUR_PACKAGES, JSON.stringify(INITIAL_TOUR_PACKAGES));
          return INITIAL_TOUR_PACKAGES;
        }

        return parsed;
      }
    } catch (e) {
      console.error(e);
    }
    return INITIAL_TOUR_PACKAGES;
  });

  const [rewards, setRewards] = useState<FastTrackRewardClaim[]>(() => {
    if (typeof window === 'undefined') return INITIAL_REWARDS;
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.REWARDS);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return INITIAL_REWARDS;
  });

  const [rewardMilestones, setRewardMilestones] = useState<PhysicalRewardMilestone[]>(() => {
    if (typeof window === 'undefined') return INITIAL_REWARD_MILESTONES;
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.REWARD_MILESTONES);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return INITIAL_REWARD_MILESTONES;
  });

  const refreshTours = async () => {
    setIsToursLoading(true);
    setToursError(null);
    try {
      const res = await tourService.getTours();
      if (res.success && res.data) {
        setIsApiConnected(true);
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
      const res = await rewardService.getRewards();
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
      } else if (!res.success && res.error) {
        setRewardsError(res.error);
      }
    } catch (err: unknown) {
      setRewardsError(err instanceof Error ? err.message : 'Failed to fetch rewards');
    } finally {
      setIsRewardsLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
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
    if (typeof window === 'undefined') return INITIAL_PAYOUT_REQUESTS;
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.PAYOUTS);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return INITIAL_PAYOUT_REQUESTS;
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

  // Associates Actions
  const addAssociate = (data: Partial<Associate>) => {
    const newId = `SSH-${Math.floor(100000 + Math.random() * 900000)}`;
    const newAssoc: Associate = {
      id: newId,
      name: data.name || 'New Associate',
      email: data.email || '',
      phone: data.phone || '',
      gender: data.gender || 'Female',
      rank: (data.rank || (data.isActivated ? 'Star' : 'Registered Associate')) as RankType,
      sponsorId: data.sponsorId || 'SSH-10001 (Founder Desk)',
      sponsorName: data.sponsorName || 'Rajesh Verma',
      directCount: data.directCount || 0,
      teamSize: data.teamSize || 0,
      bvPoints: data.bvPoints || (data.isActivated ? 100 : 0),
      joinedDate: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
      isActivated: data.isActivated ?? true,
      kycStatus: data.kycStatus || 'Pending',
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
    showToast(`Associate ${newAssoc.name} (${newId}) added successfully!`, 'success');
  };

  const updateAssociate = (id: string, data: Partial<Associate>) => {
    setAssociates(prev => prev.map(a => (a.id === id ? { ...a, ...data } : a)));
    showToast(`Associate ${id} updated`, 'info');
  };

  const toggleAssociateActivation = (id: string) => {
    setAssociates(prev =>
      prev.map(a => {
        if (a.id === id) {
          const nextActivated = !a.isActivated;
          return {
            ...a,
            isActivated: nextActivated,
            rank: nextActivated && a.rank === 'Registered Associate' ? 'Star' : a.rank,
            bvPoints: nextActivated && a.bvPoints === 0 ? 100 : a.bvPoints
          };
        }
        return a;
      })
    );
    showToast(`Associate ID activation status toggled`, 'success');
  };

  const verifyKYC = (id: string, status: 'Verified' | 'Rejected') => {
    setAssociates(prev =>
      prev.map(a => (a.id === id ? { ...a, kycStatus: status } : a))
    );
    showToast(`KYC status set to ${status} for associate ${id}`, 'info');
  };

  const adjustBV = (id: string, delta: number) => {
    setAssociates(prev =>
      prev.map(a => {
        if (a.id === id) {
          const newBV = Math.max(0, a.bvPoints + delta);
          return { ...a, bvPoints: newBV };
        }
        return a;
      })
    );
    showToast(`Adjusted BV points for ${id}`, 'success');
  };

  const deleteAssociate = (id: string) => {
    setAssociates(prev => prev.filter(a => a.id !== id));
    showToast(`Associate ${id} removed`, 'warning');
  };

  // Orders Actions
  const updateOrderStatus = (
    orderId: string,
    status: Order['fulfillmentStatus'],
    courier?: string,
    tracking?: string
  ) => {
    setOrders(prev =>
      prev.map(o => {
        if (o.orderId === orderId) {
          return {
            ...o,
            fulfillmentStatus: status,
            courierName: courier || o.courierName,
            trackingNo: tracking || o.trackingNo
          };
        }
        return o;
      })
    );
    showToast(`Order #${orderId} status updated to: ${status}`, 'success');
  };

  const cancelOrder = (orderId: string) => {
    setOrders(prev =>
      prev.map(o => (o.orderId === orderId ? { ...o, fulfillmentStatus: 'Cancelled' } : o))
    );
    showToast(`Order #${orderId} marked as Cancelled`, 'warning');
  };

  const addOrder = (data: Partial<Order>) => {
    const orderNum = `SSH-ORD-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const invoiceNum = `INV-SSH-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;

    const newOrder: Order = {
      orderId: orderNum,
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
        cgst: Math.round((data.amount || 0) * 0.06),
        sgst: Math.round((data.amount || 0) * 0.06),
        taxableAmount: Math.round((data.amount || 0) / 1.12)
      }
    };

    setOrders(prev => [newOrder, ...prev]);
    showToast(`Manual Order #${orderNum} created!`, 'success');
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
      size: prod.size || 'XL with Wings (280mm)',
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

  // Payouts Actions
  const approvePayout = (id: string) => {
    setPayouts(prev =>
      prev.map(p => (p.id === id ? { ...p, status: 'Approved' } : p))
    );
    showToast(`Payout ${id} approved for processing`, 'success');
  };

  const markPayoutProcessed = (id: string, utrNumber: string) => {
    setPayouts(prev =>
      prev.map(p => {
        if (p.id === id) {
          return {
            ...p,
            status: 'Processed',
            utrNumber: utrNumber || `UTR${Date.now()}`,
            processedDate: new Date().toLocaleString('en-IN')
          };
        }
        return p;
      })
    );
    showToast(`Payout #${id} marked as Paid (UTR: ${utrNumber})`, 'success');
  };

  const rejectPayout = (id: string, reason: string) => {
    setPayouts(prev =>
      prev.map(p => (p.id === id ? { ...p, status: 'Rejected', remarks: reason } : p))
    );
    showToast(`Payout ${id} rejected: ${reason}`, 'error');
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
    showToast(`Tour package "${newTour.destination}" published!`, 'success');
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
        localStorage.setItem(STORAGE_KEYS.TOUR_PACKAGES, JSON.stringify(updated));
      }
      return updated;
    });

    // API Integration: PUT /api/admin/tours/:id
    const res = await tourService.updateTour(id, updates);
    if (res.success) {
      await refreshTours();
      showToast(res.message || 'Tour package updated on server!', 'success');
      return true;
    }
    showToast(`Tour package updated locally (${res.error || 'offline'})`, 'info');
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
      value: data.value ? (data.value.startsWith('₹') ? data.value : `₹${data.value}`) : '₹299',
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
    showToast('Physical reward updated successfully!', 'success');
  };

  const deleteReward = (id: string) => {
    setRewards(prev => {
      const updated = prev.filter(r => r.id !== id);
      if (typeof window !== 'undefined') {
        localStorage.setItem(STORAGE_KEYS.REWARDS, JSON.stringify(updated));
      }
      return updated;
    });
    showToast('Physical reward removed', 'info');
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

  const addRewardMilestone = (data: Partial<PhysicalRewardMilestone>) => {
    const newId = `prm-${Date.now()}`;
    const newMilestone: PhysicalRewardMilestone = {
      id: data.id || newId,
      month: data.month || 'Month 1',
      monthNumber: data.monthNumber || 1,
      reward: data.reward || 'Physical Milestone Reward',
      category: data.category || 'Product Stock',
      value: data.value ? (data.value.startsWith('₹') ? data.value : `₹${data.value}`) : '₹299',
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

  // Company Config
  const updateCompanyConfig = (cfg: Partial<CompanyConfig>) => {
    setCompanyConfig(prev => ({ ...prev, ...cfg }));
    showToast('Company settings updated', 'success');
  };

  // Run Weekly Sunday Closing Simulation
  const runSundayClosing = () => {
    // 1. Calculate generation incomes for active leaders
    const activeCount = associates.filter(a => a.isActivated).length;
    const generatedIncomeBonus = activeCount * 450;

    // 2. Create simulated pending payout batch
    const pendingBatchId = `TXN-WTH-CLS-${Date.now().toString().slice(-4)}`;
    const newPayout: PayoutRequest = {
      id: pendingBatchId,
      associateId: "SSH-849204",
      associateName: "Pooja Sharma",
      phone: "+91 98765 12345",
      bankDetails: {
        account: "912384729103",
        ifsc: "HDFC0001234",
        bankName: "HDFC Bank",
        holderName: "Pooja Sharma",
        upi: "pooja@okhdfcbank"
      },
      pan: "ABCPS1234F",
      requestDate: `Closing: ${new Date().toLocaleDateString('en-IN')}`,
      amount: generatedIncomeBonus,
      tdsDeduction: Math.round(generatedIncomeBonus * 0.05),
      adminCharge: Math.round(generatedIncomeBonus * 0.05),
      netPayable: Math.round(generatedIncomeBonus * 0.90),
      withdrawalMode: "UPI",
      status: "Pending",
      remarks: "Weekly Sunday Closing Automatic Settlement"
    };

    setPayouts(prev => [newPayout, ...prev]);
    triggerConfetti();
    showToast(
      `Weekly Sunday Midnight Closing executed! Payout batch generated for ${activeCount} active leaders.`,
      'success'
    );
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
    showToast('Reset all admin demo data to default state!', 'info');
  };

  // Aggregated Stats
  const totalRevenue = orders
    .filter(o => o.fulfillmentStatus !== 'Cancelled')
    .reduce((sum, o) => sum + o.amount, 0);

  const totalOrders = orders.length;
  const totalAssociates = associates.length;
  const activeAssociates = associates.filter(a => a.isActivated).length;
  const totalBV = associates.reduce((sum, a) => sum + a.bvPoints, 0) + orders.reduce((sum, o) => sum + o.bv, 0);

  const pendingPayouts = payouts.filter(p => p.status === 'Pending');
  const pendingPayoutTotal = pendingPayouts.reduce((sum, p) => sum + p.netPayable, 0);
  const pendingPayoutCount = pendingPayouts.length;

  const processingOrdersCount = orders.filter(o => o.fulfillmentStatus === 'Confirmed').length;
  const lowStockCount = products.filter(p => p.stockQuantity < 500 || !p.inStock).length;

  return (
    <AdminContext.Provider
      value={{
        isAuthenticated,
        adminUser,
        login,
        logout,
        isLogoutConfirmOpen,
        setIsLogoutConfirmOpen,
        updateAdminProfile,
        currentTab,
        setCurrentTab,
        associates,
        orders,
        products,
        payouts,
        tours,
        tourPackages,
        rewards,
        rewardMilestones,
        companyConfig,
        updateCompanyConfig,
        selectedOrder,
        setSelectedOrder,
        selectedAssociate,
        setSelectedAssociate,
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
        addAssociate,
        updateAssociate,
        toggleAssociateActivation,
        verifyKYC,
        adjustBV,
        deleteAssociate,
        updateOrderStatus,
        cancelOrder,
        addOrder,
        addProduct,
        updateProduct,
        toggleProductStock,
        deleteProduct,
        isProductsLoading,
        productsError,
        isApiConnected,
        refreshProducts,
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
        addReward,
        updateReward,
        deleteReward,
        updateRewardStatus,
        addRewardMilestone,
        updateRewardMilestone,
        deleteRewardMilestone,
        isRewardsLoading,
        rewardsError,
        refreshRewards,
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
          lowStockCount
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
