import apiClient from '@/lib/api/client';
import { useAuthStore } from '@/lib/store/authStore';
import type { 
  LoginRequest, 
  LoginResponse, 
  StaffLoginRequest,
  RegisterRequest, 
  RegisterResponse,
  VerifyEmailRequest
} from '@/types/auth';
import type { ApiResponse, User } from '@/types';

async function signIn(path: string, data: LoginRequest | StaffLoginRequest) {
  const response = await apiClient.post<LoginResponse>(path, data);
  const { user, accessToken } = response.data.data;
  useAuthStore.getState().login(user, accessToken);
  return user;
}

export const authApi = {
  /** Patients, with their email. The refresh token arrives in a cookie. */
  login: (data: LoginRequest) => signIn('/auth/login', data),

  /** Staff, with the username the clinic gave them. */
  staffLogin: (data: StaffLoginRequest) => signIn('/auth/staff/login', data),

  getProfile: async (): Promise<User> => {
    const response = await apiClient.get<ApiResponse<User>>('/auth/profile');
    if (!response.data.data) throw new Error('Failed to fetch profile');
    return response.data.data;
  },

  // Register
  register: async (data: RegisterRequest): Promise<RegisterResponse> => {
    const response = await apiClient.post<RegisterResponse>('/auth/register', data);
    return response.data;
  },

  // Verify email with OTP
  verifyEmail: async (data: VerifyEmailRequest): Promise<{ success: boolean; message: string }> => {
    const response = await apiClient.post('/auth/verify-email', data);
    return response.data;
  },

  // Resend verification email
  resendVerification: async (email: string): Promise<{ success: boolean; message: string }> => {
    const response = await apiClient.post('/auth/resend-otp', { email });
    return response.data;
  },

  /** Signs out here even when the backend cannot be reached. */
  logout: async (): Promise<void> => {
    await apiClient.post('/auth/logout').catch(() => {});
    useAuthStore.getState().clearAuth();
  },

  // Forgot Password — step 1: request OTP
  forgotPassword: async (email: string): Promise<{ success: boolean; message: string }> => {
    const response = await apiClient.post('/auth/forgot-password', { email });
    return response.data;
  },

  // Forgot Password — step 2: verify OTP
  verifyResetOtp: async (
    email: string,
    code: string,
  ): Promise<{ success: boolean; message: string }> => {
    const response = await apiClient.post('/auth/verify-reset-otp', { email, code });
    return response.data;
  },

  // Forgot Password — step 3: set new password
  resetPassword: async (
    email: string,
    code: string,
    newPassword: string,
  ): Promise<{ success: boolean; message: string }> => {
    const response = await apiClient.post('/auth/reset-password', {
      email,
      code,
      newPassword,
    });
    return response.data;
  },
};

export default authApi;


