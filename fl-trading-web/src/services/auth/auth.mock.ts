import { IAuthService } from './auth.service.interface';
import { 
  LoginRequest, 
  LoginResponse, 
  RegisterRequest, 
  RegisterResponse, 
  ChangePasswordRequest, 
  ResetPasswordRequest, 
  SponsorVerifyResponse, 
  OtpResponse 
} from '@/types/auth';
import { AssociateMember } from '@/lib/db';
import { MOCK_SEED_MEMBERS, MOCK_SPONSORS } from '@/mock/auth.mock.data';
import { verifyAdminCredentials, ADMIN_CONFIG } from '@/lib/adminAuth';

class AuthMockService implements IAuthService {
  private members: Map<string, AssociateMember & { password?: string }> = new Map();
  private currentMemberId: string = '';

  constructor() {
    MOCK_SEED_MEMBERS.forEach((m) => {
      this.members.set(m.id, { ...m });
    });
  }

  async login(credentials: LoginRequest): Promise<LoginResponse> {
    await new Promise((r) => setTimeout(r, 200));

    const id = credentials.associateId?.trim();
    const phone = credentials.phone?.replace(/[^0-9]/g, '');
    const pass = credentials.password?.trim();

    // 1. Check for Authorized Super Admin Credentials
    if (verifyAdminCredentials(id || phone || credentials.email, pass)) {
      const adminUrl = typeof window !== 'undefined'
        ? (process.env.NEXT_PUBLIC_ADMIN_URL || `${window.location.protocol}//${window.location.hostname}:3001`)
        : 'http://localhost:3001';
      const token = `mock_admin_token_${Date.now()}`;
      if (typeof window !== 'undefined') {
        localStorage.setItem('ssh_admin_auth', 'true');
        localStorage.removeItem('ssh_isLoggedIn');
        localStorage.setItem('ssh_admin_user', JSON.stringify(ADMIN_CONFIG.user));
      }
      return {
        success: true,
        message: 'Welcome back, Rajesh Verma! Super Admin session authorized.',
        isAdmin: true,
        adminRedirectUrl: `${adminUrl}?auth=true&token=${token}`,
        token,
        member: ADMIN_CONFIG.user as any,
      };
    }

    const checkId = (id || phone || credentials.email || '').toLowerCase();
    const isExplicitAdminAttempt =
      checkId === ADMIN_CONFIG.email.toLowerCase() ||
      checkId === 'admin' ||
      checkId.startsWith('admin@') ||
      checkId === 'superadmin';

    if (isExplicitAdminAttempt) {
      return {
        success: false,
        error: 'Invalid Administrator password. Please enter the authorized Super Admin password.',
      };
    }

    let foundMember: (AssociateMember & { password?: string }) | undefined;

    if (id) {
      foundMember = this.members.get(id);
    } else if (phone) {
      for (const m of Array.from(this.members.values())) {
        if (m.phone.replace(/[^0-9]/g, '').endsWith(phone.slice(-10))) {
          foundMember = m;
          break;
        }
      }
    }

    if (!foundMember) {
      return {
        success: false,
        error: 'Associate ID or registered mobile not found. Please verify or register.',
      };
    }

    if (!pass || (foundMember.password && foundMember.password !== pass)) {
      return {
        success: false,
        error: 'Invalid password. Please check your credentials.',
      };
    }

    this.currentMemberId = foundMember.id;
    const token = `mock_token_${foundMember.id}_${Date.now()}`;

    if (typeof window !== 'undefined') {
      localStorage.setItem('ssh_auth_token', token);
      localStorage.setItem('ssh_user', JSON.stringify(foundMember));
      localStorage.setItem('ssh_isLoggedIn', 'true');
    }

    const isFirstTime = foundMember.status === 'Inactive' || !foundMember.isActivated;
    const greeting = isFirstTime ? `Welcome, ${foundMember.name}!` : `Welcome back, ${foundMember.name}!`;

    return {
      success: true,
      message: greeting,
      isFirstLogin: isFirstTime,
      token,
      member: {
        ...foundMember,
        isFirstLogin: isFirstTime,
      },
    };
  }

  async register(formData: RegisterRequest): Promise<RegisterResponse> {
    await new Promise((r) => setTimeout(r, 300));

    if (!formData.fullName || !formData.phone) {
      return { success: false, error: 'Full name and mobile phone are required.' };
    }
    if (!formData.email) {
      return { success: false, error: 'Email address is required.' };
    }
    if (!formData.pan || !formData.pan.trim()) {
      return { success: false, error: 'PAN Card number is required for income tax & TDS compliance.' };
    }
    if (formData.password && formData.password.length < 6) {
      return { success: false, error: 'Password must be at least 6 characters long.' };
    }

    const cleanSponsor = (formData.sponsorId || 'SSH-10001').split(' ')[0].trim();
    const sponsorMeta = MOCK_SPONSORS[cleanSponsor] || { id: cleanSponsor, name: 'SS Healthcare Official', rank: 'Founder' };

    const newId = `SSH-${Math.floor(100000 + Math.random() * 900000)}`;
    const newMember: AssociateMember & { password?: string } = {
      id: newId,
      name: formData.fullName,
      email: formData.email || `${newId.toLowerCase()}@sshealthcare.in`,
      phone: formData.phone,
      gender: formData.gender || 'Female',
      rank: 'Unranked',
      level: 0,
      sponsorId: sponsorMeta.id,
      sponsorName: sponsorMeta.name,
      directCount: 0,
      teamSize: 0,
      bvPoints: 0,
      joinedDate: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
      isActivated: false,
      status: 'Inactive',
      pan: formData.pan || 'PENDING-KYC',
      aadhaar: formData.aadhaar || 'PENDING-KYC',
      kycVerified: false,
      bankDetails: {
        account: formData.accountNumber || '',
        ifsc: formData.ifscCode || '',
        bankName: formData.bankName || 'Verified Bank Account',
        holderName: formData.accountHolderName || formData.fullName,
        upi: formData.upiId || '',
      },
      address: {
        street: formData.address || '',
        city: formData.city || 'Delhi',
        state: formData.state || 'Delhi NCR',
        pincode: formData.pincode || '110001',
      },
      password: formData.password || '',
    };

    this.members.set(newId, newMember);
    this.currentMemberId = newId;
    const token = `mock_token_${newId}_${Date.now()}`;

    if (typeof window !== 'undefined') {
      localStorage.setItem('ssh_auth_token', token);
      localStorage.setItem('ssh_user', JSON.stringify(newMember));
      localStorage.setItem('ssh_isLoggedIn', 'true');
    }

    return {
      success: true,
      message: `Registration successful! Your Associate ID is ${newId}`,
      token,
      member: newMember,
    };
  }

  async getMe(): Promise<{ success: boolean; member?: AssociateMember; error?: string }> {
    const member = this.currentMemberId ? this.members.get(this.currentMemberId) : undefined;
    if (!member) {
      return { success: false, error: 'Unauthorized: no active session.' };
    }
    return { success: true, member };
  }

  async logout(): Promise<{ success: boolean; message?: string }> {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('ssh_auth_token');
      localStorage.removeItem('ssh_isLoggedIn');
    }
    return { success: true, message: 'Logged out successfully' };
  }

  async changePassword(data: ChangePasswordRequest): Promise<{ success: boolean; message?: string; error?: string }> {
    await new Promise((r) => setTimeout(r, 200));
    if (!data.currentPassword) {
      return { success: false, error: 'Current password is required.' };
    }
    if (!data.newPassword || data.newPassword.length < 6) {
      return { success: false, error: 'New password must be at least 6 characters.' };
    }
    const member = this.members.get(this.currentMemberId);
    if (member) {
      member.password = data.newPassword;
    }
    return { success: true, message: 'Password updated successfully in mock store.' };
  }

  async resetPassword(data: ResetPasswordRequest): Promise<{ success: boolean; message?: string; error?: string }> {
    await new Promise((r) => setTimeout(r, 200));
    if (!data.newPassword || data.newPassword.length < 6) {
      return { success: false, error: 'New password must be at least 6 characters.' };
    }
    return { success: true, message: 'Password reset successfully.' };
  }

  async verifySponsor(code: string): Promise<SponsorVerifyResponse> {
    await new Promise((r) => setTimeout(r, 150));
    const cleanCode = code.split(' ')[0].trim().toUpperCase();
    const sponsor = MOCK_SPONSORS[cleanCode];

    if (sponsor) {
      return {
        success: true,
        valid: true,
        sponsorId: sponsor.id,
        sponsorName: sponsor.name,
        sponsorRank: sponsor.rank,
      };
    }

    // Also check registered members
    for (const m of Array.from(this.members.values())) {
      if (m.id.toUpperCase() === cleanCode) {
        return {
          success: true,
          valid: true,
          sponsorId: m.id,
          sponsorName: m.name,
          sponsorRank: m.rank,
        };
      }
    }

    return {
      success: false,
      valid: false,
      error: `Sponsor code '${code}' not found in active associate records.`,
    };
  }

  async sendOtp(phone: string): Promise<OtpResponse> {
    await new Promise((r) => setTimeout(r, 200));
    return {
      success: true,
      message: `OTP sent to ${phone}`,
      otp: '123456',
    };
  }

  async verifyOtp(phone: string, otp: string): Promise<{ success: boolean; valid: boolean; error?: string }> {
    await new Promise((r) => setTimeout(r, 150));
    if (otp === '123456') {
      return { success: true, valid: true };
    }
    return { success: false, valid: false, error: 'Invalid verification code.' };
  }
}

export const authMockService = new AuthMockService();
