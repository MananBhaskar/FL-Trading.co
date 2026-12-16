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

export interface IAuthService {
  login(credentials: LoginRequest): Promise<LoginResponse>;
  register(formData: RegisterRequest): Promise<RegisterResponse>;
  getMe(): Promise<{ success: boolean; member?: AssociateMember; error?: string }>;
  logout(): Promise<{ success: boolean; message?: string }>;
  changePassword(data: ChangePasswordRequest): Promise<{ success: boolean; message?: string; error?: string }>;
  resetPassword(data: ResetPasswordRequest): Promise<{ success: boolean; message?: string; error?: string }>;
  verifySponsor(code: string): Promise<SponsorVerifyResponse>;
  sendOtp(phone: string): Promise<OtpResponse>;
  verifyOtp(phone: string, otp: string): Promise<{ success: boolean; valid: boolean; error?: string }>;
}
