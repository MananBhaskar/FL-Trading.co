'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import confetti from 'canvas-confetti';
import {
  Associate,
  Order,
  ProductItem,
  PayoutRequest,
  TourQualification,
  FastTrackRewardClaim,
  CompanyConfig,
  RankType
} from '../types';
import {
  INITIAL_COMPANY_CONFIG,
  INITIAL_PRODUCTS,
  INITIAL_ASSOCIATES,
  INITIAL_ORDERS,
  INITIAL_PAYOUT_REQUESTS,
  INITIAL_TOURS,
  INITIAL_REWARDS
} from '../data/adminData';

export interface AdminUser {
  email: string;
  name: string;
  role: string;
  avatar?: string;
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

  currentTab: string;
  setCurrentTab: (tab: string) => void;
  associates: Associate[];
  orders: Order[];
  products: ProductItem[];
  payouts: PayoutRequest[];
  tours: TourQualification[];
  rewards: FastTrackRewardClaim[];
  companyConfig: CompanyConfig;
  updateCompanyConfig: (cfg: Partial<CompanyConfig>) => void;
  
  // Selection
  selectedOrder: Order | null;
  setSelectedOrder: (order: Order | null) => void;
  selectedAssociate: Associate | null;
  setSelectedAssociate: (assoc: Associate | null) => void;
  invoiceOrder: Order | null;
  setInvoiceOrder: (order: Order | null) => void;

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
  addProduct: (product: Partial<ProductItem>) => void;
  updateProduct: (id: string, updates: Partial<ProductItem>) => void;
  toggleProductStock: (id: string) => void;
  deleteProduct: (id: string) => void;

  // Actions - Payouts
  approvePayout: (id: string) => void;
  markPayoutProcessed: (id: string, utrNumber: string) => void;
  rejectPayout: (id: string, reason: string) => void;

  // Actions - Tours & Rewards
  addTour: (tour: Partial<TourQualification>) => void;
  deleteTour: (id: string) => void;
  updateTourStatus: (id: string, status: TourQualification['status'], voucher?: string) => void;
  updateRewardStatus: (id: string, status: FastTrackRewardClaim['status'], courierDetails?: string) => void;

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
  REWARDS: 'ssh_admin_rewards',
  CONFIG: 'ssh_admin_config'
};

export const AdminProvider = ({ children }: { children: ReactNode }) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      const auth = localStorage.getItem(STORAGE_KEYS.AUTH);
      return auth === 'true';
    } catch {
      return false;
    }
  });

  const [adminUser, setAdminUser] = useState<AdminUser | null>(() => {
    if (typeof window === 'undefined') return null;
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.USER);
      if (saved) return JSON.parse(saved);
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
    setIsAuthenticated(false);
    if (typeof window !== 'undefined') {
      localStorage.removeItem(STORAGE_KEYS.AUTH);
    }
    showToast('Admin session closed successfully.', 'info');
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

  const [orders, setOrders] = useState<Order[]>(() => {
    if (typeof window === 'undefined') return INITIAL_ORDERS;
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ORDERS);
      if (saved) return JSON.parse(saved);

      // Check if website orders exist in localStorage
      const websiteOrders = localStorage.getItem('ssh_orders');
      if (websiteOrders) {
        const parsed: Order[] = JSON.parse(websiteOrders);
        const combined = [...parsed];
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
      localStorage.setItem(STORAGE_KEYS.REWARDS, JSON.stringify(rewards));
    }
  }, [rewards]);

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
      fulfillmentStatus: 'Confirmed - Packaging in Progress',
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

  // Products Actions
  const addProduct = (prod: Partial<ProductItem>) => {
    const newId = `skyfee-${(prod.name || 'product').toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString().slice(-4)}`;
    const newProduct: ProductItem = {
      id: newId,
      name: prod.name || 'Skyfee New Product',
      tagline: prod.tagline || 'Essential Hygiene Care',
      category: prod.category || 'Hygiene Care',
      price: prod.price || 300,
      mrp: prod.mrp || 350,
      retailMargin: Math.max(0, (prod.mrp || 350) - (prod.price || 300)),
      bv: prod.bv || 25,
      packCount: prod.packCount || 1,
      padCount: prod.padCount || 20,
      size: prod.size || 'XL with Wings (280mm)',
      image: prod.image || '/skyfee-product.jpg',
      isStarterKit: prod.isStarterKit || false,
      badge: prod.badge || 'Popular',
      inStock: prod.inStock ?? true,
      stockQuantity: prod.stockQuantity || 500,
      description: prod.description || 'Premium Skyfee sanitary care product designed for women hygiene.',
      features: prod.features || [
        'Anion Anti-Bacterial Strip',
        'Breathable cotton surface',
        '24/7 Day & Night Leak protection'
      ]
    };

    setProducts(prev => [...prev, newProduct]);
    showToast(`Product ${newProduct.name} added to catalog!`, 'success');
  };

  const updateProduct = (id: string, updates: Partial<ProductItem>) => {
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
    showToast(`Product updated successfully`, 'info');
  };

  const toggleProductStock = (id: string) => {
    setProducts(prev =>
      prev.map(p => (p.id === id ? { ...p, inStock: !p.inStock } : p))
    );
    showToast(`Product stock status updated`, 'info');
  };

  const deleteProduct = (id: string) => {
    setProducts(prev => prev.filter(p => p.id !== id));
    showToast(`Product removed from catalog`, 'warning');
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
      associateId: data.associateId || 'SSH-1001',
      associateName: data.associateName || 'Associate Leader',
      rank: (data.rank || 'Ruby') as RankType,
      destination: data.destination || 'Shimla & Kasauli (2N/3D)',
      duration: data.duration || '2 Nights / 3 Days',
      qualifiedDate: data.qualifiedDate || new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
      status: data.status || 'Qualified',
      travelVoucherNo: data.travelVoucherNo || '',
      notes: data.notes || '100% Fully Company Sponsored Luxury Leadership Tour.'
    };

    setTours(prev => {
      const updated = [newTour, ...prev];
      if (typeof window !== 'undefined') {
        localStorage.setItem(STORAGE_KEYS.TOURS, JSON.stringify(updated));
      }
      return updated;
    });
    showToast(`Tour qualification #${newId} for ${newTour.associateName} created!`, 'success');
    triggerConfetti();
  };

  const deleteTour = (id: string) => {
    setTours(prev => {
      const updated = prev.filter(t => t.id !== id);
      if (typeof window !== 'undefined') {
        localStorage.setItem(STORAGE_KEYS.TOURS, JSON.stringify(updated));
      }
      return updated;
    });
    showToast(`Tour qualification #${id} removed`, 'info');
  };

  const updateTourStatus = (id: string, status: TourQualification['status'], voucher?: string) => {
    setTours(prev => {
      const updated = prev.map(t => (t.id === id ? { ...t, status, travelVoucherNo: voucher || t.travelVoucherNo } : t));
      if (typeof window !== 'undefined') {
        localStorage.setItem(STORAGE_KEYS.TOURS, JSON.stringify(updated));
      }
      return updated;
    });
    showToast(`Tour status updated to ${status}`, 'success');
  };

  const updateRewardStatus = (id: string, status: FastTrackRewardClaim['status'], courierDetails?: string) => {
    setRewards(prev => {
      const updated = prev.map(r => (r.id === id ? { ...r, status, courierDetails: courierDetails || r.courierDetails } : r));
      if (typeof window !== 'undefined') {
        localStorage.setItem(STORAGE_KEYS.REWARDS, JSON.stringify(updated));
      }
      return updated;
    });
    showToast(`Fast-Track reward status updated to ${status}`, 'success');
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
    setRewards(INITIAL_REWARDS);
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

  const processingOrdersCount = orders.filter(o => o.fulfillmentStatus === 'Confirmed - Packaging in Progress').length;
  const lowStockCount = products.filter(p => p.stockQuantity < 500 || !p.inStock).length;

  return (
    <AdminContext.Provider
      value={{
        isAuthenticated,
        adminUser,
        login,
        logout,
        currentTab,
        setCurrentTab,
        associates,
        orders,
        products,
        payouts,
        tours,
        rewards,
        companyConfig,
        updateCompanyConfig,
        selectedOrder,
        setSelectedOrder,
        selectedAssociate,
        setSelectedAssociate,
        invoiceOrder,
        setInvoiceOrder,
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
        approvePayout,
        markPayoutProcessed,
        rejectPayout,
        addTour,
        deleteTour,
        updateTourStatus,
        updateRewardStatus,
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
