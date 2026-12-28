import { useRouter } from '@/i18n/navigation';
import { useTranslations } from 'next-intl';
import { useAuthStore } from '@/lib/store/authStore';
import { authApi } from '@/features/auth/api/auth';
import { markActivity } from '@/lib/auth/idle';
import type { LoginRequest, RegisterRequest, StaffLoginRequest } from '@/types/auth';
import type { User } from '@/types';
import { toast } from 'sonner';
import { useApiHandler } from '@/hooks/useApiHandler';

export const useAuth = () => {
  const router = useRouter();
  const t = useTranslations('auth');
  
  const {
    user,
    isAuthenticated,
    isLoading: storeLoading,
    setLoading,
  } = useAuthStore();

  const { execute, isLoading: actionLoading } = useApiHandler();

  /** Where to go next is up to `PublicRoute`, which sees the session appear. */
  const signIn = (request: () => Promise<User>) => {
    setLoading(true);
    return execute(request, {
      showSuccessToast: false,
      errorFallbackMsg: t('login.failed'),
      onSuccess: (signedIn) => {
        markActivity();
        toast.success(t('login.success'), {
          description: t('login.successDescription', { name: signedIn.fullName }),
        });
      },
    }).finally(() => setLoading(false));
  };

  const login = (credentials: LoginRequest) =>
    signIn(() => authApi.login(credentials));

  const staffLogin = (credentials: StaffLoginRequest) =>
    signIn(() => authApi.staffLogin(credentials));

  const register = async (data: RegisterRequest) => {
    return execute(
      async () => {
        setLoading(true);
        const response = await authApi.register(data);
        if (!response.success) throw new Error(response.message || 'Registration failed');
        
        router.push(`/verify-email?email=${encodeURIComponent(data.email)}`);
        return response;
      },
      {
        onSuccessMsg: t('register.success'),
        errorFallbackMsg: t('register.failed'),
      }
    ).finally(() => setLoading(false));
  };

  const logout = async () => {
    const isStaff = user?.accountType === 'STAFF';
    setLoading(true);
    await authApi.logout();
    setLoading(false);
    toast.success(t('logout.success'), {
      description: t('logout.successDescription'),
    });
    router.push(isStaff ? '/staff/login' : '/login');
  };

  const verifyEmail = async (email: string, otp: string) => {
    return execute(
      async () => {
        setLoading(true);
        const response = await authApi.verifyEmail({ email, code: otp });
        setTimeout(() => router.push('/login'), 2000);
        return response;
      },
      {
        onSuccessMsg: t('verify.success'),
        errorFallbackMsg: t('verify.failed'),
      }
    ).finally(() => setLoading(false));
  };

  const resendVerification = async (email: string) => {
    return execute(
      async () => {
        setLoading(true);
        return await authApi.resendVerification(email);
      },
      {
        onSuccessMsg: t('verify.resendSuccess'),
        errorFallbackMsg: t('verify.resendFailed'),
      }
    ).finally(() => setLoading(false));
  };

  const forgotPassword = async (email: string) => {
    return execute(
      async () => {
        setLoading(true);
        return await authApi.forgotPassword(email);
      },
      {
        onSuccessMsg: t('forgotPassword.success'),
        errorFallbackMsg: t('forgotPassword.failed'),
      }
    ).finally(() => setLoading(false));
  };

  const verifyResetOtp = async (email: string, code: string) => {
    return execute(
      async () => {
        setLoading(true);
        return await authApi.verifyResetOtp(email, code);
      },
      {
        onSuccessMsg: t('forgotPassword.verifyOtpSuccess'),
        errorFallbackMsg: t('forgotPassword.verifyOtpFailed'),
      }
    ).finally(() => setLoading(false));
  };

  const resetPassword = async (email: string, code: string, newPassword: string) => {
    return execute(
      async () => {
        setLoading(true);
        return await authApi.resetPassword(email, code, newPassword);
      },
      {
        onSuccessMsg: t('forgotPassword.resetSuccess'),
        errorFallbackMsg: t('forgotPassword.resetFailed'),
      }
    ).finally(() => setLoading(false));
  };

  return {
    user,
    isAuthenticated,
    isLoading: storeLoading || actionLoading,
    login,
    staffLogin,
    register,
    logout,
    verifyEmail,
    resendVerification,
    forgotPassword,
    verifyResetOtp,
    resetPassword,
  };
};
