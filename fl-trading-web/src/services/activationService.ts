/**
 * FL Trading.co Activation Service & Architecture
 * 
 * Separates activation order management and payment verification from UI components.
 * Ready for future backend integration with real banking gateways and webhooks.
 */

import { AccountStatus } from './memberAccessService';

export interface ActivationKitDetails {
  sku: string;
  name: string;
  tagline: string;
  subtitle?: string;
  price: number;
  mrp: number;
  bv: number;
  packCount: number;
  padCount: number;
  totalPads?: number;
  sizes: string;
  highlights: string[];
  features?: string[];
  image: string;
}

export interface ActivationOrder {
  orderId: string;
  memberId: string;
  kitSku: string;
  amount: number;
  bvPoints: number;
  paymentMethod: 'UPI' | 'NET_BANKING' | 'CARD' | 'IMPS' | 'BANK_TRANSFER' | string;
  transactionRef: string;
  status: 'PENDING_PAYMENT' | 'PENDING_VERIFICATION' | 'VERIFIED' | 'REJECTED';
  createdAt: string;
  verifiedAt?: string;
  note?: string;
  paymentDetails?: {
    payerName?: string;
    payerPhone?: string;
    upiId?: string;
    bankName?: string;
    accountNumber?: string;
    cardLast4?: string;
    cardHolder?: string;
    cardType?: string;
    transferDate?: string;
  };
}

export const OFFICIAL_ACTIVATION_KIT: ActivationKitDetails = {
  sku: 'SKYFEE-KIT-1500',
  name: 'Skyfee™ Fresher Activation Starter Kit (6 Packs • 120 Pads)',
  tagline: 'Lifetime Associate ID Activation & Level 1 Star Leader Qualifier',
  price: 1500,
  mrp: 1500,
  bv: 0,
  packCount: 6,
  padCount: 120,
  sizes: '290mm & 320mm Anion Cotton Soft with Wings',
  highlights: [
    'Lifetime Associate ID activation & full business desk access',
    'Unlocks Level 1 Star Leader qualification criteria',
    'Includes 6 full packs of 20 pads each (120 pads total)',
    'Anion negative ion antibacterial chip with SAP absorbent core',
    'Free nationwide courier delivery included',
    '₹96 instant retail margin potential on distributor resale',
  ],
  image: '/skyfee-product.jpg',
};

const STORAGE_KEY_ORDER = 'ssh_activation_order';
const STORAGE_KEY_STATUS = 'ssh_account_status';

/**
 * Service providing activation kit data, order initiation, and mock payment handling.
 * Designed so that replacing with real REST/GraphQL backend calls requires zero UI changes.
 */
export const activationService = {
  /**
   * Retrieves the official company activation kit parameters.
   */
  getKitDetails(): ActivationKitDetails {
    return OFFICIAL_ACTIVATION_KIT;
  },

  /**
   * Retrieves the latest activation order from client storage or mock backend.
   */
  getLatestOrder(memberId: string): ActivationOrder | null {
    if (typeof window === 'undefined') return null;
    try {
      const raw = localStorage.getItem(`${STORAGE_KEY_ORDER}_${memberId}`);
      if (raw) return JSON.parse(raw);
    } catch (e) {
      console.error('Error reading activation order:', e);
    }
    return null;
  },

  /**
   * Step 1: Initiates a pending activation order.
   */
  async createActivationOrder(
    memberId: string, 
    paymentMethod: ActivationOrder['paymentMethod']
  ): Promise<ActivationOrder> {
    const orderId = `FLT-ACT-${Date.now().toString().slice(-6)}`;
    const order: ActivationOrder = {
      orderId,
      memberId,
      kitSku: OFFICIAL_ACTIVATION_KIT.sku,
      amount: OFFICIAL_ACTIVATION_KIT.price,
      bvPoints: OFFICIAL_ACTIVATION_KIT.bv,
      paymentMethod,
      transactionRef: `TXN-${Math.floor(100000 + Math.random() * 900000)}`,
      status: 'PENDING_PAYMENT',
      createdAt: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
    };

    if (typeof window !== 'undefined') {
      localStorage.setItem(`${STORAGE_KEY_ORDER}_${memberId}`, JSON.stringify(order));
    }

    return order;
  },

  /**
   * Step 2: Submits payment proof / transaction reference from user.
   * 
   * SECURITY RULE: Never treats a frontend payment response as confirmed active.
   * Account status transitions to 'PENDING', awaiting backend reconciliation.
   */
  async submitPaymentProof(
    memberId: string, 
    orderId: string, 
    transactionRef: string,
    paymentMethod: ActivationOrder['paymentMethod'],
    paymentDetails?: ActivationOrder['paymentDetails']
  ): Promise<{ order: ActivationOrder; accountStatus: AccountStatus }> {
    const order: ActivationOrder = {
      orderId,
      memberId,
      kitSku: OFFICIAL_ACTIVATION_KIT.sku,
      amount: OFFICIAL_ACTIVATION_KIT.price,
      bvPoints: OFFICIAL_ACTIVATION_KIT.bv,
      paymentMethod,
      transactionRef: transactionRef || `UPI-${Date.now()}`,
      status: 'PENDING_VERIFICATION',
      createdAt: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
      note: 'Payment submitted via frontend client. Awaiting backend verification.',
      paymentDetails,
    };

    if (typeof window !== 'undefined') {
      localStorage.setItem(`${STORAGE_KEY_ORDER}_${memberId}`, JSON.stringify(order));
      localStorage.setItem(`${STORAGE_KEY_STATUS}_${memberId}`, 'PENDING');
    }

    return {
      order,
      accountStatus: 'PENDING',
    };
  },

  /**
   * Step 3: Queries backend to check whether the account has been verified.
   */
  async queryVerificationStatus(memberId: string): Promise<{ accountStatus: AccountStatus; order: ActivationOrder | null }> {
    const order = this.getLatestOrder(memberId);
    let status: AccountStatus = 'INACTIVE';

    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem(`${STORAGE_KEY_STATUS}_${memberId}`) as AccountStatus;
      if (stored && ['INACTIVE', 'PENDING', 'ACTIVE'].includes(stored)) {
        status = stored;
      } else if (order?.status === 'PENDING_VERIFICATION') {
        status = 'PENDING';
      } else if (order?.status === 'VERIFIED') {
        status = 'ACTIVE';
      }
    }

    return { accountStatus: status, order };
  },

  /**
   * SIMULATED DEVELOPMENT APPROVAL (For Testing & Verification Only)
   * 
   * In production, this call is made exclusively by server-to-server payment webhooks.
   * Provided here to demonstrate the Active Member flow without a live payment gateway.
   */
  async simulateBackendApproval(memberId: string, orderId: string): Promise<{ accountStatus: AccountStatus; order: ActivationOrder }> {
    const existing = this.getLatestOrder(memberId) || await this.createActivationOrder(memberId, 'UPI');
    const verifiedOrder: ActivationOrder = {
      ...existing,
      status: 'VERIFIED',
      verifiedAt: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
      note: '[SIMULATED_SERVER_WEBHOOK] Payment verified by banking gateway mock.',
    };

    if (typeof window !== 'undefined') {
      localStorage.setItem(`${STORAGE_KEY_ORDER}_${memberId}`, JSON.stringify(verifiedOrder));
      localStorage.setItem(`${STORAGE_KEY_STATUS}_${memberId}`, 'ACTIVE');
    }

    return {
      accountStatus: 'ACTIVE',
      order: verifiedOrder,
    };
  },

  /**
   * Testing Utility: Resets account back to INACTIVE state.
   */
  async resetToInactive(memberId: string): Promise<void> {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(`${STORAGE_KEY_ORDER}_${memberId}`);
      localStorage.setItem(`${STORAGE_KEY_STATUS}_${memberId}`, 'INACTIVE');
    }
  }
};

// Convenience exports matching direct imports
export const createActivationOrder = (memberId: string, paymentMethod?: any) => 
  activationService.createActivationOrder(memberId, paymentMethod || 'UPI');

export const submitPaymentProof = (orderId: string, transactionRef: string, details?: any) =>
  activationService.submitPaymentProof(
    details?.memberId || '', 
    orderId, 
    transactionRef, 
    details?.paymentMethod || 'UPI',
    details
  );

export const simulateBackendApproval = (memberId: string, orderId?: string) =>
  activationService.simulateBackendApproval(memberId, orderId || 'FLT-ACT-SIM');

export const resetToInactive = (memberId: string) =>
  activationService.resetToInactive(memberId);
