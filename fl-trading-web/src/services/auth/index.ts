import { IAuthService } from './auth.service.interface';
import { authMockService } from './auth.mock';
import { authLiveService } from './auth.live';

const isMockMode = (): boolean => {
  if (typeof window !== 'undefined') {
    const override = localStorage.getItem('ssh_use_mock_api');
    if (override !== null) return override === 'true';
  }
  return process.env.NEXT_PUBLIC_USE_MOCK_API === 'true';
};

export const authService: IAuthService = {
  login: (creds) => (isMockMode() ? authMockService.login(creds) : authLiveService.login(creds)),
  register: (data) => (isMockMode() ? authMockService.register(data) : authLiveService.register(data)),
  getMe: () => (isMockMode() ? authMockService.getMe() : authLiveService.getMe()),
  logout: () => (isMockMode() ? authMockService.logout() : authLiveService.logout()),
  changePassword: (data) => (isMockMode() ? authMockService.changePassword(data) : authLiveService.changePassword(data)),
  resetPassword: (data) => (isMockMode() ? authMockService.resetPassword(data) : authLiveService.resetPassword(data)),
  verifySponsor: (code) => (isMockMode() ? authMockService.verifySponsor(code) : authLiveService.verifySponsor(code)),
  sendOtp: (phone) => (isMockMode() ? authMockService.sendOtp(phone) : authLiveService.sendOtp(phone)),
  verifyOtp: (phone, otp) => (isMockMode() ? authMockService.verifyOtp(phone, otp) : authLiveService.verifyOtp(phone, otp)),
};

export { authMockService, authLiveService };
