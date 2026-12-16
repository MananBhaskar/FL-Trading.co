// SS Healthcare In-App Database Engine
// Simulates a persistent database store with realistic business rules from SS Healthcare official plan PDFs

import { PRODUCTS, RANKS_DATA, FAST_TRACK_REWARDS, TOURS_DATA } from '@/data/planData';
import { ProductItem } from '@/types/product';
import { MOCK_PRODUCTS } from '@/mock/product.mock.data';
import { OrderRecord, OrderItem } from '@/types/order';
import { RewardHistoryItem } from '@/types/rewards';

export interface AssociateMember {
  id: string;
  name: string;
  email: string;
  phone: string;
  gender: string;
  rank: string;
  level: number;
  sponsorId: string;
  sponsorName: string;
  directCount: number;
  teamSize: number;
  bvPoints: number;
  joinedDate: string;
  isActivated: boolean;
  status: 'Active' | 'Pending Verification' | 'Inactive';
  pan: string;
  aadhaar: string;
  kycVerified: boolean;
  bankDetails: {
    account: string;
    ifsc: string;
    bankName: string;
    holderName: string;
    upi: string;
  };
  address: {
    street: string;
    city: string;
    state: string;
    pincode: string;
  };
  isFirstLogin?: boolean;
}

export interface EarningTransaction {
  id: string;
  memberId?: string;
  date: string;
  type: 'Generation Payout' | 'Direct Referral Bonus' | 'Milestone Pool' | 'Monthly Fast-Track' | 'Retail Margin' | 'Withdrawal Payout';
  amount: number;
  bv: number;
  status: 'Credited' | 'Settled' | 'Processing';
  description: string;
  level?: number;
  fromAssociate?: string;
}

export interface TeamMember {
  id: string;
  name: string;
  phone: string;
  email: string;
  level: number;
  generation: number;
  rank: string;
  joinedDate: string;
  directCount: number;
  teamSize: number;
  personalBV: number;
  teamBV: number;
  status: 'Active' | 'Inactive';
  sponsorId: string;
}

export interface ActivationRequest {
  id: string;
  orderId: string;
  memberId: string;
  memberName: string;
  phone: string;
  amount: number;
  razorpayPaymentId: string;
  razorpayOrderId: string;
  razorpaySignature: string;
  status: 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED';
  submittedAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
  rejectionReason?: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  action: string;
  actor: string;
  targetId: string;
  metadata: any;
}

export interface ProfileChangeRequest {
  id: string;
  memberId: string;
  memberName: string;
  type?: 'PROFILE' | 'BANK' | 'ALL';
  currentData: {
    name: string;
    phone: string;
    email: string;
    address: {
      street: string;
      city: string;
      state: string;
      pincode: string;
    };
    bankDetails?: {
      bankName?: string;
      account?: string;
      ifsc?: string;
      holderName?: string;
      upi?: string;
    };
  };
  requestedChanges: {
    name: string;
    phone: string;
    email: string;
    avatar?: string;
    address: {
      street: string;
      city: string;
      state: string;
      pincode: string;
    };
    bankDetails?: {
      bankName?: string;
      account?: string;
      ifsc?: string;
      holderName?: string;
      upi?: string;
    };
  };
  reason: string;
  status: 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED';
  submittedAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
  rejectionReason?: string;
}

// Generation Commission rates confirmed by business rules:
// L1: ₹300, L2: ₹100, L3–L7: ₹32 each, L8: ₹51.20 per eligible package
export const GENERATION_COMMISSION_RATES: Record<number, number> = {
  1: 300,
  2: 100,
  3: 32,
  4: 32,
  5: 32,
  6: 32,
  7: 32,
  8: 51.20,
};

// Repurchase Commission rate confirmed by business rules:
// ₹8 per eligible repurchase pack
export const REPURCHASE_COMMISSION_PER_PACK = 8;

// Global in-memory / state holder for the server route handlers
class DatabaseStore {
  private members: Map<string, AssociateMember & { password?: string }> = new Map();
  private sessions: Map<string, { memberId: string; expiresAt: number }> = new Map();
  private transactions: EarningTransaction[] = [];
  private memberWallets: Map<string, number> = new Map();

  private getWalletsMap(): Map<string, number> {
    if (!this.memberWallets) {
      this.memberWallets = new Map();
    }
    return this.memberWallets;
  }
  private activationRequests: ActivationRequest[] = [];
  private profileChangeRequests: ProfileChangeRequest[] = [];
  private auditLogs: AuditLog[] = [];
  private processedIdempotencyKeys: Set<string> = new Set();
  private products: ProductItem[] = [...MOCK_PRODUCTS];
  private orders: OrderRecord[] = [];
  private rewardClaims: Array<RewardHistoryItem & { memberId?: string }> = [];

  getMember(id?: string): AssociateMember | undefined {
    if (id && this.members.has(id)) {
      return this.members.get(id);
    }
    return undefined;
  }

  findMember(identifier: string): (AssociateMember & { password?: string }) | undefined {
    if (!identifier) return undefined;
    const cleanId = identifier.trim().toUpperCase();
    if (this.members.has(cleanId)) return this.members.get(cleanId);

    const cleanPhone = identifier.replace(/[^0-9]/g, '');
    for (const m of Array.from(this.members.values())) {
      if (cleanPhone && m.phone.replace(/[^0-9]/g, '').endsWith(cleanPhone.slice(-10))) {
        return m;
      }
      if (m.email.toLowerCase() === identifier.trim().toLowerCase()) {
        return m;
      }
    }
    return undefined;
  }

  createSession(memberId: string): string {
    const token = `ssh_token_${memberId}_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
    this.sessions.set(token, {
      memberId,
      expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000,
    });
    return token;
  }

  verifySession(token: string): AssociateMember | null {
    if (!token) return null;
    const cleanToken = token.replace(/^Bearer\s+/i, '').trim();

    if (cleanToken.startsWith('ssh_token_')) {
      const parts = cleanToken.split('_');
      const memberId = parts[2];
      if (memberId && this.members.has(memberId)) {
        return this.members.get(memberId)!;
      }
      return null;
    }

    const session = this.sessions.get(cleanToken);
    if (!session || session.expiresAt < Date.now()) {
      return null;
    }
    return this.getMember(session.memberId) || null;
  }

  invalidateSession(token: string): boolean {
    const cleanToken = token.replace(/^Bearer\s+/i, '').trim();
    return this.sessions.delete(cleanToken);
  }

  changePassword(memberId: string, oldPass: string, newPass: string): { success: boolean; error?: string } {
    const member = this.members.get(memberId);
    if (!member) {
      return { success: false, error: 'Member not found' };
    }
    if (member.password && member.password !== oldPass) {
      return { success: false, error: 'Incorrect current password' };
    }
    member.password = newPass;
    this.logAudit('CHANGE_PASSWORD', memberId, memberId, { timestamp: new Date().toISOString() });
    return { success: true };
  }

  setPasswordForReset(memberId: string, newPass: string): { success: boolean; error?: string } {
    const member = this.members.get(memberId);
    if (!member) {
      return { success: false, error: 'Member not found' };
    }
    member.password = newPass;
    this.logAudit('RESET_PASSWORD', memberId, memberId, { timestamp: new Date().toISOString() });
    return { success: true };
  }

  findSponsor(code: string): { valid: boolean; sponsorId?: string; sponsorName?: string; sponsorRank?: string; error?: string } {
    const clean = code.split(' ')[0].trim().toUpperCase();
    const found = this.members.get(clean);
    if (found) {
      return {
        valid: true,
        sponsorId: found.id,
        sponsorName: found.name,
        sponsorRank: found.rank,
      };
    }
    if (clean === 'SSH-10001') {
      return {
        valid: true,
        sponsorId: 'SSH-10001',
        sponsorName: 'SS Healthcare Company Desk (Founder Desk)',
        sponsorRank: 'Company Root',
      };
    }
    return {
      valid: false,
      error: `Sponsor code '${code}' not found in active associate records.`,
    };
  }

  updateMember(updates: Partial<AssociateMember>, memberId?: string): AssociateMember {
    if (!memberId) {
      throw new Error('Member ID is required');
    }
    const existing = this.members.get(memberId);
    if (!existing) {
      throw new Error('Member not found');
    }
    const updated = { ...existing, ...updates };
    this.members.set(memberId, updated);
    this.logAudit('UPDATE_MEMBER', 'system', memberId, updates);
    return updated;
  }

  getTeam(memberId?: string): TeamMember[] {
    if (!memberId) return [];
    const result: TeamMember[] = [];
    const visited = new Set<string>([memberId.toUpperCase()]);
    let frontier: string[] = [memberId.toUpperCase()];

    for (let gen = 1; gen <= 8 && frontier.length > 0; gen++) {
      const nextFrontier: string[] = [];
      for (const parentId of frontier) {
        for (const m of Array.from(this.members.values())) {
          const mSponsor = (m.sponsorId || '').split(' ')[0].trim().toUpperCase();
          if (mSponsor === parentId && !visited.has(m.id.toUpperCase())) {
            visited.add(m.id.toUpperCase());
            nextFrontier.push(m.id.toUpperCase());
            result.push({
              id: m.id,
              name: m.name,
              phone: m.phone,
              email: m.email,
              level: gen,
              generation: gen,
              rank: m.rank || 'Unranked',
              joinedDate: m.joinedDate,
              directCount: m.directCount || 0,
              teamSize: m.teamSize || 0,
              personalBV: m.bvPoints || 0,
              teamBV: m.bvPoints || 0,
              status: m.isActivated && m.status === 'Active' ? 'Active' : 'Inactive',
              sponsorId: mSponsor,
            });
          }
        }
      }
      frontier = nextFrontier;
    }

    return result;
  }

  getTransactions(memberId?: string): EarningTransaction[] {
    if (!memberId) return [];
    const targetMember = this.members.get(memberId);
    if (!targetMember || !targetMember.isActivated || targetMember.status === 'Inactive') {
      return [];
    }
    return this.transactions.filter(t => t.memberId === memberId);
  }

  getEarningsSummary(memberId?: string) {
    const targetMember = memberId ? this.members.get(memberId) : undefined;
    const isInactive = !targetMember || !targetMember.isActivated || targetMember.status === 'Inactive';

    if (isInactive || !memberId) {
      return {
        wallet: {
          balance: 0,
          generationWallet: 0,
          repurchaseBVWallet: 0,
          availableWithdrawal: 0,
          totalEarned: 0,
          totalWithdrawn: 0,
          pendingPayout: 0,
          currency: 'INR',
        },
        breakdown: {
          generationEarnings: 0,
          milestoneEarnings: 0,
          fastTrackEarnings: 0,
          retailMarginEarnings: 0,
          repurchaseEarnings: 0,
          totalEarned: 0,
          totalWithdrawn: 0,
        },
        generationBreakdown: [1, 2, 3, 4, 5, 6, 7, 8].map(lvl => ({
          level: lvl,
          rate: GENERATION_COMMISSION_RATES[lvl] || 0,
          activeCount: 0,
          totalEarned: 0,
        })),
        repurchaseBreakdown: {
          packCount: 0,
          ratePerPack: REPURCHASE_COMMISSION_PER_PACK,
          totalEarned: 0,
          totalBV: 0,
        },
        transactions: [],
        recentTransactions: [],
        fastTrackRewards: FAST_TRACK_REWARDS,
        toursData: TOURS_DATA,
      };
    }

    const transactions = this.getTransactions(memberId);
    const wallet = this.getWallet(memberId);
    const memberTeam = this.getTeam(memberId);

    const generationEarnings = transactions
      .filter(t => t.type === 'Generation Payout' && t.amount > 0)
      .reduce((sum, t) => sum + t.amount, 0);

    const milestoneEarnings = transactions
      .filter(t => t.type === 'Milestone Pool' && t.amount > 0)
      .reduce((sum, t) => sum + t.amount, 0);

    const fastTrackEarnings = transactions
      .filter(t => t.type === 'Monthly Fast-Track' && t.amount > 0)
      .reduce((sum, t) => sum + t.amount, 0);

    const retailMarginEarnings = transactions
      .filter(t => t.type === 'Retail Margin' && t.amount > 0)
      .reduce((sum, t) => sum + t.amount, 0);

    const repurchaseEarnings = retailMarginEarnings;

    const totalEarned = transactions
      .filter(t => t.amount > 0)
      .reduce((sum, t) => sum + t.amount, 0);

    const totalWithdrawn = Math.abs(
      transactions
        .filter(t => t.amount < 0)
        .reduce((sum, t) => sum + t.amount, 0)
    );

    // Calculate confirmed 8-level generation breakdown
    const generationBreakdown = [1, 2, 3, 4, 5, 6, 7, 8].map(lvl => {
      const rate = GENERATION_COMMISSION_RATES[lvl] || 0;
      const count = memberTeam.filter(m => m.generation === lvl && m.status === 'Active').length;
      const earnedAtLevel = transactions
        .filter(t => t.type === 'Generation Payout' && t.level === lvl && t.amount > 0)
        .reduce((s, t) => s + t.amount, 0);
      return {
        level: lvl,
        rate,
        activeCount: count,
        totalEarned: earnedAtLevel,
      };
    });

    const repurchaseBreakdown = {
      packCount: Math.round(repurchaseEarnings / REPURCHASE_COMMISSION_PER_PACK) || 0,
      ratePerPack: REPURCHASE_COMMISSION_PER_PACK,
      totalEarned: repurchaseEarnings,
      totalBV: (Math.round(repurchaseEarnings / REPURCHASE_COMMISSION_PER_PACK) || 0) * 25,
    };

    return {
      wallet: {
        balance: wallet.balance,
        generationWallet: generationEarnings,
        repurchaseBVWallet: retailMarginEarnings,
        availableWithdrawal: wallet.balance,
        totalEarned,
        totalWithdrawn,
        pendingPayout: 0,
        currency: 'INR',
      },
      breakdown: {
        generationEarnings,
        milestoneEarnings,
        fastTrackEarnings,
        retailMarginEarnings,
        repurchaseEarnings,
        totalEarned,
        totalWithdrawn,
      },
      generationBreakdown,
      repurchaseBreakdown,
      transactions: transactions.map(t => ({
        ...t,
        deductions: 0,
        netAmount: t.amount,
      })),
      recentTransactions: transactions.slice(0, 10).map(t => ({
        ...t,
        deductions: 0,
        netAmount: t.amount,
      })),
      fastTrackRewards: FAST_TRACK_REWARDS,
      toursData: TOURS_DATA,
    };
  }

  getTransactionsFiltered(params?: {
    memberId?: string;
    type?: string;
    status?: string;
    search?: string;
    page?: number;
    limit?: number;
  }) {
    if (!params?.memberId) {
      return {
        transactions: [],
        total: 0,
        page: 1,
        limit: Number(params?.limit) || 10,
        totalPages: 1,
        totalAmount: 0,
      };
    }
    let list = this.getTransactions(params.memberId).map(t => ({
      ...t,
      deductions: 0,
      netAmount: t.amount,
    }));

    if (params?.type && params.type !== 'ALL') {
      list = list.filter(t => t.type.toLowerCase().includes(params.type!.toLowerCase()));
    }

    if (params?.status && params.status !== 'ALL') {
      list = list.filter(t => t.status.toLowerCase() === params.status!.toLowerCase());
    }

    if (params?.search) {
      const q = params.search.toLowerCase();
      list = list.filter(
        t =>
          t.id.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q) ||
          (t.fromAssociate && t.fromAssociate.toLowerCase().includes(q))
      );
    }

    const page = Number(params?.page) || 1;
    const limit = Number(params?.limit) || 10;
    const startIndex = (page - 1) * limit;
    const paged = list.slice(startIndex, startIndex + limit);
    const totalAmount = list.reduce((acc, t) => acc + (t.amount > 0 ? t.amount : 0), 0);

    return {
      transactions: paged,
      total: list.length,
      page,
      limit,
      totalPages: Math.ceil(list.length / limit) || 1,
      totalAmount,
    };
  }

  getWallet(memberId?: string) {
    if (!memberId) {
      return {
        balance: 0,
        totalEarned: 0,
        totalWithdrawn: 0,
        pendingPayout: 0,
        currency: 'INR',
      };
    }
    const targetMember = this.members.get(memberId);

    if (!targetMember || !targetMember.isActivated || targetMember.status === 'Inactive') {
      return {
        balance: 0,
        totalEarned: 0,
        totalWithdrawn: 0,
        pendingPayout: 0,
        currency: 'INR',
      };
    }

    const memberTxns = this.transactions.filter(t => t.memberId === memberId);
    const totalEarned = memberTxns
      .filter(t => t.amount > 0)
      .reduce((sum, t) => sum + t.amount, 0);
    const totalWithdrawn = Math.abs(
      memberTxns
        .filter(t => t.amount < 0)
        .reduce((sum, t) => sum + t.amount, 0)
    );
    const currentBalance = this.getWalletsMap().get(memberId) ?? (totalEarned - totalWithdrawn);

    return {
      balance: Math.max(0, currentBalance),
      totalEarned,
      totalWithdrawn,
      pendingPayout: 0,
      currency: 'INR',
    };
  }

  // Audited withdrawal with zero deductions and uniform ₹1,000 minimum across all levels
  requestWithdrawal(amount: number, mode: string = 'UPI', idempotencyKey?: string, memberId?: string) {
    if (!memberId) {
      throw new Error('Member ID is required');
    }
    const targetMember = this.members.get(memberId);
    if (!targetMember) {
      throw new Error('Member not found');
    }
    if (idempotencyKey) {
      if (this.processedIdempotencyKeys.has(idempotencyKey)) {
        throw new Error('Duplicate request: Idempotency key already processed');
      }
      this.processedIdempotencyKeys.add(idempotencyKey);
    }

    if (!amount || amount <= 0) {
      throw new Error('Withdrawal amount must be greater than zero');
    }
    if (amount < 1000) {
      throw new Error('Minimum withdrawal amount is ₹1,000. Amounts below ₹1,000 carry forward to the next week.');
    }

    const currentWallet = this.getWallet(memberId);
    if (amount > currentWallet.balance) {
      throw new Error('Insufficient wallet balance');
    }

    // Zero deductions rule: Gross amount = Net amount (100% disbursed)
    const newBal = currentWallet.balance - amount;
    this.getWalletsMap().set(memberId, newBal);

    const newTxn: EarningTransaction = {
      id: `TXN-${Math.floor(1000 + Math.random() * 9000)}`,
      memberId,
      date: new Date().toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        timeZone: 'Asia/Kolkata',
      }),
      type: 'Withdrawal Payout',
      amount: -amount,
      bv: 0,
      status: 'Processing',
      description: `Payout via ${mode} (${mode === 'UPI' ? targetMember.bankDetails?.upi || 'UPI' : targetMember.bankDetails?.bankName || 'Bank'}) • 100% Disbursed (Zero Deductions)`,
    };
    this.transactions.unshift(newTxn);

    this.logAudit('WITHDRAWAL_REQUESTED', memberId, newTxn.id, {
      amount,
      mode,
      deductions: 0,
      netDisbursed: amount,
    });

    return newTxn;
  }

  clearMemberTransactions(memberId: string) {
    this.transactions = this.transactions.filter(t => t.memberId !== memberId || t.amount === 0);
    this.getWalletsMap().set(memberId, 0);
  }

  // 1. Razorpay Order Generation
  createRazorpayOrder(amount: number = 1500, receiptPrefix: string = 'SSH-ACT') {
    const orderId = `order_${Math.random().toString(36).substring(2, 12)}`;
    const receipt = `${receiptPrefix}-${Date.now().toString().slice(-6)}`;
    return {
      orderId,
      amount: amount * 100, // paise for Razorpay
      currency: 'INR',
      receipt,
      keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID || 'rzp_test_SNpCTt9AUYnOyq',
    };
  }

  // 2. Verified Payment Record & Activation Request for Admin Review
  recordRazorpayPaymentAndCreateRequest(data: {
    razorpayPaymentId: string;
    razorpayOrderId: string;
    razorpaySignature: string;
    amount?: number;
    memberId?: string;
    memberName?: string;
    phone?: string;
    idempotencyKey?: string;
  }): ActivationRequest {
    if (data.idempotencyKey) {
      if (this.processedIdempotencyKeys.has(data.idempotencyKey)) {
        throw new Error('Duplicate activation submission: payment already registered');
      }
      this.processedIdempotencyKeys.add(data.idempotencyKey);
    }

    const memberId = data.memberId || '';
    const storedMember = memberId ? this.members.get(memberId) : undefined;
    const request: ActivationRequest = {
      id: `REQ-ACT-${Date.now().toString().slice(-6)}`,
      orderId: `SSH-ACT-${Date.now().toString().slice(-6)}`,
      memberId,
      memberName: data.memberName || storedMember?.name || 'Associate',
      phone: data.phone || storedMember?.phone || '',
      amount: data.amount || 1500,
      razorpayPaymentId: data.razorpayPaymentId,
      razorpayOrderId: data.razorpayOrderId,
      razorpaySignature: data.razorpaySignature,
      status: 'PENDING_APPROVAL',
      submittedAt: new Date().toISOString(),
    };

    this.activationRequests.unshift(request);

    // Update member account status to PENDING (Awaiting Admin Review)
    if (storedMember) {
      storedMember.status = 'Pending Verification';
      storedMember.isActivated = false;
    }

    this.logAudit('ACTIVATION_REQUEST_SUBMITTED', memberId, request.id, {
      paymentId: data.razorpayPaymentId,
      amount: request.amount,
      status: 'PENDING_APPROVAL',
    });

    return request;
  }

  // 3. Admin Activation Requests List
  getActivationRequests(): ActivationRequest[] {
    return this.activationRequests;
  }

  // 4. Authorized Admin Approval Workflow
  approveActivationRequest(requestId: string, adminId: string = 'ADMIN-DESK-01', memberId?: string): { success: boolean; member: AssociateMember } {
    const req = this.activationRequests.find(r => r.id === requestId || r.orderId === requestId);
    let targetMemberId = req ? req.memberId : (memberId || '');

    if (!req) {
      if (!targetMemberId || !this.members.has(targetMemberId)) {
        throw new Error('Activation request not found');
      }
      const existingMember = this.members.get(targetMemberId)!;
      const newReq: ActivationRequest = {
        id: requestId,
        orderId: requestId,
        memberId: targetMemberId,
        memberName: existingMember.name,
        phone: existingMember.phone,
        amount: 1500,
        razorpayPaymentId: `pay_${Date.now()}`,
        razorpayOrderId: `order_${Date.now()}`,
        razorpaySignature: 'admin_verified',
        status: 'APPROVED',
        submittedAt: new Date().toISOString(),
        reviewedAt: new Date().toISOString(),
        reviewedBy: adminId,
      };
      this.activationRequests.unshift(newReq);
    } else {
      req.status = 'APPROVED';
      req.reviewedAt = new Date().toISOString();
      req.reviewedBy = adminId;
      targetMemberId = req.memberId;
    }

    const targetMember = this.members.get(targetMemberId);
    if (!targetMember) {
      throw new Error('Associate account not found');
    }
    targetMember.status = 'Active';
    targetMember.isActivated = true;
    targetMember.bvPoints = (targetMember.bvPoints || 0) + 100;

    // Distribute confirmed generation commissions
    this.distributeGenerationCommissions(targetMemberId);

    this.logAudit('ACTIVATION_APPROVED', adminId, targetMemberId, {
      requestId,
      bvCredited: 100,
      newStatus: 'Active',
    });

    return { success: true, member: targetMember };
  }

  // 5. Authorized Admin Rejection Workflow
  rejectActivationRequest(requestId: string, reason: string, adminId: string = 'ADMIN-DESK-01'): ActivationRequest {
    const req = this.activationRequests.find(r => r.id === requestId);
    if (!req) throw new Error('Activation request not found');

    req.status = 'REJECTED';
    req.reviewedAt = new Date().toISOString();
    req.reviewedBy = adminId;
    req.rejectionReason = reason;

    const targetMember = this.members.get(req.memberId);
    if (targetMember) {
      targetMember.status = 'Inactive';
      targetMember.isActivated = false;
    }

    this.logAudit('ACTIVATION_REJECTED', adminId, req.id, { reason });
    return req;
  }

  // 6. Confirmed Generation Commissions Distribution
  // L1: ₹300, L2: ₹100, L3–L7: ₹32 each, L8: ₹51.20 per eligible package
  distributeGenerationCommissions(newMemberId: string) {
    const levels = [
      { level: 1, amount: GENERATION_COMMISSION_RATES[1] },
      { level: 2, amount: GENERATION_COMMISSION_RATES[2] },
      { level: 3, amount: GENERATION_COMMISSION_RATES[3] },
      { level: 4, amount: GENERATION_COMMISSION_RATES[4] },
      { level: 5, amount: GENERATION_COMMISSION_RATES[5] },
      { level: 6, amount: GENERATION_COMMISSION_RATES[6] },
      { level: 7, amount: GENERATION_COMMISSION_RATES[7] },
      { level: 8, amount: GENERATION_COMMISSION_RATES[8] },
    ];

    const today = new Date().toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      timeZone: 'Asia/Kolkata',
    });

    let currentSponsorId = this.members.get(newMemberId)?.sponsorId;
    levels.forEach(lvl => {
      if (!currentSponsorId) return;
      const sponsor = this.members.get(currentSponsorId);
      if (sponsor && sponsor.isActivated && sponsor.status === 'Active') {
        const txn: EarningTransaction = {
          id: `TXN-GEN-${lvl.level}-${Math.floor(1000 + Math.random() * 9000)}`,
          memberId: currentSponsorId,
          date: today,
          type: 'Generation Payout',
          amount: lvl.amount,
          bv: 0,
          status: 'Credited',
          description: `Level ${lvl.level} Generation Commission from Associate ${newMemberId}`,
          level: lvl.level,
          fromAssociate: newMemberId,
        };
        this.transactions.unshift(txn);
        const curBal = this.getWalletsMap().get(currentSponsorId) || 0;
        this.getWalletsMap().set(currentSponsorId, curBal + lvl.amount);
      }
      currentSponsorId = sponsor?.sponsorId;
    });

    this.logAudit('GENERATION_COMMISSIONS_DISTRIBUTED', 'system', newMemberId, { levels });
  }

  // 7. Confirmed Repurchase Commissions Distribution
  // ₹8 per eligible repurchase pack across downlines
  distributeRepurchaseCommissions(buyerMemberId: string, packCount: number = 1) {
    const totalEarning = packCount * REPURCHASE_COMMISSION_PER_PACK;
    const today = new Date().toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      timeZone: 'Asia/Kolkata',
    });

    const txn: EarningTransaction = {
      id: `TXN-REP-${Math.floor(1000 + Math.random() * 9000)}`,
      memberId: buyerMemberId,
      date: today,
      type: 'Retail Margin',
      amount: totalEarning,
      bv: packCount * 25,
      status: 'Credited',
      description: `Repurchase Commission: ${packCount} Pack(s) × ₹${REPURCHASE_COMMISSION_PER_PACK} = ₹${totalEarning}`,
      fromAssociate: buyerMemberId,
    };

    this.transactions.unshift(txn);
    const curBal = this.getWalletsMap().get(buyerMemberId) || 0;
    this.getWalletsMap().set(buyerMemberId, curBal + totalEarning);

    this.logAudit('REPURCHASE_COMMISSION_CREDITED', 'system', buyerMemberId, {
      packCount,
      ratePerPack: REPURCHASE_COMMISSION_PER_PACK,
      totalEarning,
    });

    return txn;
  }

  // 8. Sunday Closing Calculation Engine (Asia/Kolkata UTC+05:30)
  executeSundayClosing() {
    const kolkataNow = new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      dateStyle: 'full',
      timeStyle: 'long',
    }).format(new Date());

    const totalGeneration = this.transactions
      .filter(t => t.type === 'Generation Payout')
      .reduce((sum, t) => sum + t.amount, 0);

    const totalRepurchase = this.transactions
      .filter(t => t.type === 'Retail Margin')
      .reduce((sum, t) => sum + t.amount, 0);

    let ranksPromoted = 0;

    // Evaluate promotions across stored members
    for (const [id, m] of Array.from(this.members.entries())) {
      if (m.status !== 'Active') continue;
      const directs = m.directCount || 0;
      const team = m.teamSize || 0;

      let newRank = m.rank;
      let newLevel = m.level;

      if (directs >= 5 && m.level < 1) {
        newRank = 'Star';
        newLevel = 1;
      } else if (team >= 25 && m.level < 2) {
        newRank = 'Silver';
        newLevel = 2;
      } else if (team >= 125 && m.level < 3) {
        newRank = 'Gold';
        newLevel = 3;
      } else if (team >= 625 && m.level < 4) {
        newRank = 'Ruby';
        newLevel = 4;
      } else if (team >= 3125 && m.level < 5) {
        newRank = 'Platinum';
        newLevel = 5;
      } else if (team >= 15625 && m.level < 6) {
        newRank = 'Diamond';
        newLevel = 6;
      } else if (team >= 78125 && m.level < 7) {
        newRank = 'Crown';
        newLevel = 7;
      } else if (team >= 390625 && m.level < 8) {
        newRank = 'King';
        newLevel = 8;
      }

      if (newRank !== m.rank) {
        const oldRank = m.rank;
        m.rank = newRank;
        m.level = newLevel;
        ranksPromoted++;
        this.logAudit('MEMBER_PROMOTED', 'sunday_scheduler', id, {
          previousRank: oldRank,
          promotedTo: newRank,
          level: newLevel,
        });
      }
    }

    const auditId = `AUD-${Date.now().toString().slice(-6)}`;
    this.logAudit('SUNDAY_CLOSING_EXECUTED', 'system_scheduler', 'ALL_MEMBERS', {
      timezone: 'Asia/Kolkata',
      executedAt: kolkataNow,
      totalGeneration,
      totalRepurchase,
      ranksPromoted,
    });

    return {
      success: true,
      executedAt: kolkataNow,
      timezone: 'Asia/Kolkata' as const,
      totalGeneration,
      totalRepurchase,
      ranksPromoted,
      auditLogId: auditId,
      payoutSchedule: {
        nextClosing: 'Next Sunday at 11:59:59 pm IST',
        windowReset: true,
      },
    };
  }

  private logAudit(action: string, actor: string, targetId: string, metadata: any) {
    this.auditLogs.unshift({
      id: `AUD-${Date.now().toString().slice(-6)}`,
      timestamp: new Date().toISOString(),
      action,
      actor,
      targetId,
      metadata,
    });
  }

  getAuditLogs(): AuditLog[] {
    return this.auditLogs;
  }

  getWithdrawalRequests(status?: string): EarningTransaction[] {
    let list = this.transactions.filter(t => t.type === 'Withdrawal Payout');
    if (status && status !== 'ALL') {
      list = list.filter(t => t.status.toLowerCase() === status.toLowerCase());
    }
    return list;
  }

  processWithdrawal(txnId: string, utr: string, adminId: string = 'ADMIN-DESK-01'): { success: boolean; transaction: EarningTransaction } {
    const txn = this.transactions.find(t => t.id === txnId && t.type === 'Withdrawal Payout');
    if (!txn) throw new Error('Withdrawal request transaction not found');
    txn.status = 'Settled';
    (txn as any).referenceId = utr;
    (txn as any).utr = utr;
    txn.description = `${txn.description} • Settled via UTR: ${utr}`;
    this.logAudit('WITHDRAWAL_SETTLED', adminId, txnId, { utr, amount: txn.amount, settledAt: new Date().toISOString() });
    return { success: true, transaction: txn };
  }

  getAllMembers(params?: { search?: string; status?: string; page?: number; limit?: number }) {
    let list = Array.from(this.members.values());
    if (params?.status && params.status !== 'ALL') {
      list = list.filter(m => m.status.toLowerCase() === params.status!.toLowerCase());
    }
    if (params?.search) {
      const q = params.search.toLowerCase();
      list = list.filter(m =>
        m.id.toLowerCase().includes(q) ||
        m.name.toLowerCase().includes(q) ||
        m.phone.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q)
      );
    }
    const page = params?.page || 1;
    const limit = params?.limit || 10;
    const startIndex = (page - 1) * limit;
    return {
      members: list.slice(startIndex, startIndex + limit),
      total: list.length,
      page,
      limit,
      totalPages: Math.ceil(list.length / limit) || 1,
    };
  }

  updateMemberStatus(id: string, status: 'Active' | 'Pending Verification' | 'Inactive', adminId: string = 'ADMIN-DESK-01') {
    const m = this.members.get(id);
    if (!m) throw new Error('Member not found');
    const oldStatus = m.status;
    m.status = status;
    if (status === 'Active') m.isActivated = true;
    if (status === 'Inactive') m.isActivated = false;
    this.logAudit('MEMBER_STATUS_CHANGED', adminId, id, { oldStatus, newStatus: status });
    return m;
  }

  registerAssociate(data: any): { member: AssociateMember; token: string } {
    const newId = `SSH-${Math.floor(100000 + Math.random() * 900000)}`;
    const cleanSponsorId = (data.sponsorId || 'SSH-10001').split(' ')[0].trim().toUpperCase();
    const newMember: AssociateMember = {
      id: newId,
      name: data.fullName || 'Associate',
      email: data.email || `${newId.toLowerCase()}@sshealthcare.in`,
      phone: data.phone || '',
      gender: data.gender || 'Female',
      rank: 'Unranked',
      level: 0,
      sponsorId: cleanSponsorId,
      sponsorName: data.sponsorName || 'SS Healthcare Company Desk (Direct Onboarding)',
      directCount: 0,
      teamSize: 0,
      bvPoints: 0,
      joinedDate: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
      isActivated: false,
      status: 'Inactive',
      pan: data.pan || 'PENDING-KYC',
      aadhaar: data.aadhaar || 'PENDING-KYC',
      kycVerified: false,
      bankDetails: {
        account: data.accountNumber || '',
        ifsc: data.ifscCode || '',
        bankName: data.bankName || 'Pending Verification',
        holderName: data.accountHolderName || data.fullName || '',
        upi: data.upiId || '',
      },
      address: {
        street: data.address || '',
        city: data.city || 'Delhi',
        state: data.state || 'Delhi',
        pincode: data.pincode || '',
      },
    };

    this.members.set(newId, { ...newMember, password: data.password });
    this.getWalletsMap().set(newId, 0);

    // Update upline direct/team counts if sponsored by a registered associate
    const directSponsor = this.members.get(cleanSponsorId);
    if (directSponsor) {
      directSponsor.directCount = (directSponsor.directCount || 0) + 1;
      let ancestorId: string | undefined = cleanSponsorId;
      for (let i = 0; i < 8 && ancestorId; i++) {
        const anc = this.members.get(ancestorId);
        if (!anc) break;
        anc.teamSize = (anc.teamSize || 0) + 1;
        ancestorId = (anc.sponsorId || '').split(' ')[0].trim().toUpperCase();
      }
    }

    this.transactions.unshift({
      id: `TXN-${Math.floor(1000 + Math.random() * 9000)}`,
      memberId: newId,
      date: newMember.joinedDate,
      type: 'Retail Margin',
      amount: 0,
      bv: data.kitOption === 'with-kit' ? 100 : 0,
      status: 'Settled',
      description: 'Account Created: ₹0 Free Registration',
    });

    const token = this.createSession(newId);
    this.logAudit('REGISTER_ASSOCIATE', newId, newId, { sponsorId: newMember.sponsorId });

    return {
      member: newMember,
      token,
    };
  }

  // --- Product Management Operations ---

  getProducts(params?: { category?: string; search?: string; inStockOnly?: boolean }): ProductItem[] {
    let result = [...this.products];
    if (params?.category && params.category !== 'ALL' && params.category !== 'All') {
      result = result.filter(p => p.category.toLowerCase() === params.category!.toLowerCase());
    }
    if (params?.search) {
      const q = params.search.toLowerCase().trim();
      result = result.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.tagline.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.size.toLowerCase().includes(q)
      );
    }
    if (params?.inStockOnly) {
      result = result.filter(p => p.inStock);
    }
    return result;
  }

  getProductById(id: string): ProductItem | undefined {
    return this.products.find(p => p.id === id);
  }

  createProduct(data: any, actor: string = 'ADMIN'): ProductItem {
    const id = data.id || `product-${Date.now()}`;
    const newProduct: ProductItem = {
      id,
      name: data.name,
      tagline: data.tagline || '',
      category: data.category || 'General',
      price: Number(data.price),
      mrp: Number(data.mrp),
      retailMargin: Number(data.mrp) - Number(data.price),
      bv: Number(data.bv),
      packCount: Number(data.packCount || 1),
      padCount: Number(data.padCount || 20),
      size: data.size ? String(data.size).replace(/280\s*mm/gi, '290mm') : 'XL with Wings (290mm)',
      image: data.image || '/skyfee-product.jpg',
      isStarterKit: Boolean(data.isStarterKit),
      badge: data.badge || '',
      inStock: data.inStock !== undefined ? Boolean(data.inStock) : true,
      stockCount: Number(data.stockCount || 100),
      rating: 5.0,
      reviewsCount: 1,
      features: Array.isArray(data.features) ? data.features : [],
      description: data.description || '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    this.products.unshift(newProduct);
    this.logAudit('CREATE_PRODUCT', actor, id, { name: newProduct.name, price: newProduct.price });
    return newProduct;
  }

  updateProduct(id: string, updates: any, actor: string = 'ADMIN'): ProductItem | null {
    const index = this.products.findIndex(p => p.id === id);
    if (index === -1) return null;
    const existing = this.products[index];
    const updated: ProductItem = {
      ...existing,
      ...updates,
      price: updates.price !== undefined ? Number(updates.price) : existing.price,
      mrp: updates.mrp !== undefined ? Number(updates.mrp) : existing.mrp,
      bv: updates.bv !== undefined ? Number(updates.bv) : existing.bv,
      updatedAt: new Date().toISOString()
    };
    if (updates.price !== undefined || updates.mrp !== undefined) {
      updated.retailMargin = updated.mrp - updated.price;
    }
    this.products[index] = updated;
    this.logAudit('UPDATE_PRODUCT', actor, id, updates);
    return updated;
  }

  deleteProduct(id: string, actor: string = 'ADMIN'): boolean {
    const index = this.products.findIndex(p => p.id === id);
    if (index === -1) return false;
    this.products.splice(index, 1);
    this.logAudit('DELETE_PRODUCT', actor, id, {});
    return true;
  }

  // --- Order & Invoice Management Operations ---
  getOrders(memberId?: string): OrderRecord[] {
    if (memberId) {
      return this.orders.filter(o => o.memberId === memberId);
    }
    return this.orders;
  }

  getOrderById(orderId: string): OrderRecord | undefined {
    return this.orders.find(o => o.orderId === orderId || o.id === orderId);
  }

  deductWalletForOrder(memberId: string, walletAmount: number, referenceId: string) {
    const deduct = Number(walletAmount) || 0;
    if (!memberId || deduct <= 0) return;

    const currentBal = this.getWallet(memberId).balance;
    if (deduct > currentBal) {
      throw new Error('Insufficient withdrawal wallet balance.');
    }
    this.getWalletsMap().set(memberId, Number((currentBal - deduct).toFixed(2)));
    const debitTxn: EarningTransaction = {
      id: `ORD-DEBIT-${Math.floor(1000 + Math.random() * 9000)}`,
      memberId,
      date: new Date().toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        timeZone: 'Asia/Kolkata',
      }),
      type: 'ORDER_PAYMENT' as any,
      amount: -deduct,
      bv: 0,
      status: 'Settled',
      description: `Product Purchase via Withdrawal Wallet (${referenceId})`,
    };
    this.transactions.unshift(debitTxn);
  }

  createOrder(data: any, memberId: string): OrderRecord {
    const year = new Date().getFullYear();
    const orderId = `SSH-ORD-${year}-${Math.floor(1000 + Math.random() * 9000)}`;
    const invoiceNo = `INV-SSH-${year}-${Math.floor(10000 + Math.random() * 90000)}`;
    const date = new Date().toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    const amount = Number(data.amount || data.totalAmount || 0);
    const bv = Number(
      data.bv ??
        (Array.isArray(data.items)
          ? data.items.reduce((sum: number, it: any) => sum + Number(it.bv || 0) * Number(it.quantity || 1), 0)
          : 0)
    );
    const walletDeduction =
      data.paymentMethod === 'WALLET' || data.paymentMode === 'WALLET'
        ? Number(data.walletAmount ?? amount)
        : Number(data.walletAmount ?? 0);

    if (walletDeduction > 0) {
      this.deductWalletForOrder(memberId, walletDeduction, orderId);
    }

    const trackingNo = `DTDC${Math.floor(100000000 + Math.random() * 900000000)}IN`;
    const member = this.getMember(memberId);

    const newOrder: OrderRecord = {
      id: `ord-${Date.now()}`,
      orderId,
      memberId,
      invoiceNo,
      date,
      items: Array.isArray(data.items) ? data.items : [],
      amount,
      bv,
      paymentMethod: data.paymentMethod || 'UPI Instant',
      paymentStatus: 'Paid',
      fulfillmentStatus: 'Confirmed - Packaging in Progress',
      trackingNo,
      shippingAddress: data.shippingAddress || {
        name: member?.name || '',
        phone: member?.phone || '',
        address: member?.address?.street || '',
        city: member?.address?.city || '',
        state: member?.address?.state || '',
        pincode: member?.address?.pincode || '',
      },
      gstin: '07AAGCS1982Q1Z5',
      taxBreakdown: {
        cgst: 0,
        sgst: 0,
        taxableAmount: amount,
      },
      createdAt: new Date().toISOString(),
    };

    this.orders.unshift(newOrder);
    this.logAudit('CREATE_ORDER', memberId, orderId, { amount, bv, itemsCount: newOrder.items.length });
    return newOrder;
  }

  getInvoiceData(orderId: string) {
    const order = this.getOrderById(orderId);
    if (!order) return null;

    const member = this.getMember(order.memberId);
    return {
      invoiceNo: order.invoiceNo,
      orderId: order.orderId,
      date: order.date,
      member: {
        name: order.shippingAddress.name || member?.name || '',
        id: order.memberId,
        pan: member?.pan || '',
        address: order.shippingAddress,
      },
      company: {
        name: 'SS Healthcare Pvt Ltd',
        gstin: '07AAGCS1982Q1Z5',
        cin: 'U85100DL2024PTC392811',
        address: 'SS Healthcare Towers, Sector 62, Noida, NCR, India - 201309',
      },
      items: order.items,
      amount: order.amount,
      bv: order.bv,
      taxBreakdown: order.taxBreakdown || {
        cgst: 0,
        sgst: 0,
        taxableAmount: order.amount,
      },
      paymentMethod: order.paymentMethod,
      paymentStatus: order.paymentStatus,
    };
  }

  getRewardClaims(memberId?: string): RewardHistoryItem[] {
    if (memberId) {
      return this.rewardClaims.filter(c => c.memberId === memberId);
    }
    return this.rewardClaims;
  }

  claimReward(
    memberId: string,
    rewardId: string,
    rewardType: 'FAST_TRACK' | 'LIFETIME_TOUR' = 'FAST_TRACK',
    notes?: string
  ): { success: boolean; claim: RewardHistoryItem; message: string } {
    const claimId = `HIST-${Date.now().toString().slice(-6)}`;
    const newClaim: RewardHistoryItem & { memberId?: string } = {
      id: claimId,
      memberId,
      type: rewardType,
      rewardName: rewardType === 'LIFETIME_TOUR' ? `Lifetime Tour Destination [${rewardId}]` : `Fast-Track Milestone [${rewardId}]`,
      category: rewardType === 'LIFETIME_TOUR' ? 'Lifetime Tour' : 'Fast-Track Milestone',
      qualificationPeriod: 'Current Qualification Cycle',
      claimedDate: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
      status: 'Requested',
      value: rewardType === 'LIFETIME_TOUR' ? 'All-Inclusive Tour Package' : 'Company Stock/Gift Bonus',
      referenceNo: `SSH-CLM-${Math.floor(100000 + Math.random() * 900000)}`,
      details: {
        description: `Claim request submitted for ${rewardId}. Awaiting administrative review and fulfillment scheduling.`,
        achievedTarget: 'Verified by system ledger',
        dispatchTracking: 'Pending admin review',
        notes: notes || 'Submitted via member portal',
      },
    };

    this.rewardClaims.unshift(newClaim);
    this.logAudit('REWARD_CLAIMED', memberId, claimId, { rewardId, rewardType, referenceNo: newClaim.referenceNo });
    return {
      success: true,
      claim: newClaim,
      message: `Reward claim for [${rewardId}] submitted successfully! Reference: ${newClaim.referenceNo}.`,
    };
  }

  // --- Profile Change Approval Requests ---
  getProfileChangeRequests(memberId?: string): ProfileChangeRequest[] {
    if (!this.profileChangeRequests) {
      this.profileChangeRequests = [];
    }
    if (memberId) {
      return this.profileChangeRequests.filter(r => r.memberId === memberId);
    }
    return this.profileChangeRequests;
  }

  submitProfileChangeRequest(
    memberId: string,
    requestedChanges: ProfileChangeRequest['requestedChanges'],
    reason: string
  ): ProfileChangeRequest {
    if (!this.profileChangeRequests) {
      this.profileChangeRequests = [];
    }
    const targetMember = this.getMember(memberId);
    if (!targetMember) {
      throw new Error('Member not found');
    }
    const req: ProfileChangeRequest = {
      id: `REQ-PROF-${Date.now().toString().slice(-6)}`,
      memberId: targetMember.id,
      memberName: targetMember.name,
      currentData: {
        name: targetMember.name,
        phone: targetMember.phone,
        email: targetMember.email,
        address: { ...targetMember.address },
      },
      requestedChanges,
      reason: reason.trim(),
      status: 'PENDING_APPROVAL',
      submittedAt: new Date().toISOString(),
    };
    this.profileChangeRequests.unshift(req);
    this.logAudit('PROFILE_CHANGE_REQUEST_SUBMITTED', targetMember.id, req.id, {
      reason: req.reason,
      requestedChanges,
    });
    return req;
  }

  approveProfileChangeRequest(requestId: string, adminId: string = 'ADMIN-DESK-01'): { request: ProfileChangeRequest; member: AssociateMember } {
    const req = this.getProfileChangeRequests().find(r => r.id === requestId);
    if (!req) {
      throw new Error('Profile change request not found');
    }
    req.status = 'APPROVED';
    req.reviewedAt = new Date().toISOString();
    req.reviewedBy = adminId;

    const existing = this.getMember(req.memberId);
    if (!existing) {
      throw new Error('Member not found');
    }
    const updated = this.updateMember(
      {
        name: req.requestedChanges.name,
        phone: req.requestedChanges.phone,
        email: req.requestedChanges.email,
        address: {
          ...existing.address,
          ...req.requestedChanges.address,
        },
        ...(req.requestedChanges.avatar ? { avatar: req.requestedChanges.avatar } as any : {}),
      },
      req.memberId
    );

    this.logAudit('PROFILE_CHANGE_APPROVED', adminId, req.memberId, { requestId });
    return { request: req, member: updated };
  }

  rejectProfileChangeRequest(requestId: string, reason: string, adminId: string = 'ADMIN-DESK-01'): ProfileChangeRequest {
    const req = this.getProfileChangeRequests().find(r => r.id === requestId);
    if (!req) {
      throw new Error('Profile change request not found');
    }
    req.status = 'REJECTED';
    req.reviewedAt = new Date().toISOString();
    req.reviewedBy = adminId;
    req.rejectionReason = reason;
    this.logAudit('PROFILE_CHANGE_REJECTED', adminId, req.memberId, { requestId, reason });
    return req;
  }
}

// Global singleton instance with automatic prototype and method synchronization for Next.js HMR
const globalForDb = global as unknown as { __ss_db?: DatabaseStore };

function getDatabaseStore(): DatabaseStore {
  if (
    !globalForDb.__ss_db ||
    !(globalForDb.__ss_db as any).memberWallets ||
    typeof (globalForDb.__ss_db as any).findMember !== 'function' ||
    typeof (globalForDb.__ss_db as any).verifySession !== 'function' ||
    typeof (globalForDb.__ss_db as any).setPasswordForReset !== 'function' ||
    typeof (globalForDb.__ss_db as any).getEarningsSummary !== 'function' ||
    typeof (globalForDb.__ss_db as any).executeSundayClosing !== 'function' ||
    typeof (globalForDb.__ss_db as any).getAllMembers !== 'function' ||
    typeof (globalForDb.__ss_db as any).getWithdrawalRequests !== 'function' ||
    typeof (globalForDb.__ss_db as any).getRewardClaims !== 'function' ||
    typeof (globalForDb.__ss_db as any).submitProfileChangeRequest !== 'function'
  ) {
    globalForDb.__ss_db = new DatabaseStore();
  } else {
    // Keep prototype chain in sync with latest class definition across HMR reloads
    Object.setPrototypeOf(globalForDb.__ss_db, DatabaseStore.prototype);
    if (!(globalForDb.__ss_db as any).memberWallets) {
      (globalForDb.__ss_db as any).memberWallets = new Map();
    }
  }
  return globalForDb.__ss_db;
}

// Proxy wrapper so that every property access always resolves against the refreshed instance
export const db: DatabaseStore = new Proxy({} as DatabaseStore, {
  get(_target, prop: string | symbol) {
    const store = getDatabaseStore();
    const value = (store as any)[prop];
    if (typeof value === 'function') {
      return value.bind(store);
    }
    return value;
  },
  set(_target, prop: string | symbol, value: any) {
    const store = getDatabaseStore();
    (store as any)[prop] = value;
    return true;
  },
});
