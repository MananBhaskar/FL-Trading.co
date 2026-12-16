import { AssociateMember } from '@/lib/db';

export type AccountStatus = 'INACTIVE' | 'ACTIVE' | 'PENDING';

export interface AuthSession {
  token: string;
  member: AssociateMember;
  expiresAt?: string;
}

export interface LoginRequest {
  associateId?: string;
  phone?: string;
  email?: string;
  password?: string;
  mode?: 'active' | 'inactive';
}

export interface LoginResponse {
  success: boolean;
  message?: string;
  error?: string;
  token?: string;
  member?: AssociateMember;
  isAdmin?: boolean;
  adminRedirectUrl?: string;
  isFirstLogin?: boolean;
}

export interface RegisterRequest {
  fullName: string;
  phone: string;
  email: string;
  gender?: string;
  sponsorId?: string;
  sponsorName?: string;
  pan: string;
  aadhaar?: string;
  city?: string;
  state?: string;
  address?: string;
  pincode?: string;
  password?: string;
  confirmPassword?: string;
  kitOption?: 'free' | 'starter-kit';
  // Bank Account Details for Payout Withdrawals
  bankName?: string;
  accountNumber?: string;
  ifscCode?: string;
  accountHolderName?: string;
  upiId?: string;
}

export interface RegisterResponse {
  success: boolean;
  message?: string;
  error?: string;
  token?: string;
  member?: AssociateMember;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmPassword?: string;
}

export interface ResetPasswordRequest {
  identifier: string; // phone or associateId
  otp: string;
  newPassword: string;
}

export interface SponsorVerifyResponse {
  success: boolean;
  valid: boolean;
  sponsorId?: string;
  sponsorName?: string;
  sponsorRank?: string;
  error?: string;
}

export interface OtpResponse {
  success: boolean;
  message: string;
  otp?: string; // sent only in test/demo mode
  error?: string;
}
