import axios, { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import { useAuthStore } from '@/lib/store/authStore';

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api';
export const SOCKET_URL = API_BASE_URL.replace(/\/api\/?$/, '');

export class ApiError extends Error {
  statusCode?: number;
  messageCode?: string;
  errorCode?: string;
  errorMessage?: string;
  data?: unknown;

  constructor(payload: Record<string, unknown>) {
    const msg =
      typeof payload.message === 'string'
        ? payload.message
        : typeof payload.errorMessage === 'string'
          ? payload.errorMessage
          : 'Request failed';
    super(msg);
    this.name = 'ApiError';
    Object.assign(this, payload);
  }
}

/**
 * Helper to get current locale from the window URL
 */
const getCurrentLocale = (): string => {
  if (typeof window === 'undefined') return 'vi';
  const path = window.location.pathname;
  const segments = path.split('/');
  // Expected segments: ["", "vi", "dashboard"] -> "vi"
  return ['vi', 'en'].includes(segments[1]) ? segments[1] : 'vi';
};

const AUTH_BYPASS_PATHS = [
  '/auth/login',
  '/auth/refresh',
  '/auth/register',
  '/auth/verify-email',
  '/auth/forgot-password',
  '/auth/verify-reset-otp',
  '/auth/reset-password',
  '/auth/change-password',
];

class ApiClient {
  private client: AxiosInstance;
  private refreshPromise: Promise<string> | null = null;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
      timeout: 30000,
    });

    this.setupInterceptors();
  }

  private setupInterceptors() {
    // Request interceptor
    this.client.interceptors.request.use(
      (config: InternalAxiosRequestConfig) => {
        const { accessToken } = useAuthStore.getState();
        if (accessToken && config.headers) {
          config.headers.Authorization = `Bearer ${accessToken}`;
        }
        return config;
      },
      (error: AxiosError) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor
    this.client.interceptors.response.use(
      (response) => response,
      async (error: AxiosError) => {
        const originalRequest = error.config as
          | (InternalAxiosRequestConfig & { _retry?: boolean })
          | undefined;

        const requestUrl = originalRequest?.url ?? '';
        const isAuthEndpoint = AUTH_BYPASS_PATHS.some((path) =>
          requestUrl.includes(path)
        );

        if (
          error.response?.status === 401 &&
          originalRequest &&
          !originalRequest._retry &&
          !isAuthEndpoint
        ) {
          originalRequest._retry = true;

          try {
            const newAccessToken = await this.getOrStartRefresh();

            if (originalRequest.headers) {
              originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
            }

            return this.client(originalRequest);
          } catch (refreshError) {
            useAuthStore.getState().clearAuth();

            if (typeof window !== 'undefined') {
              const locale = getCurrentLocale();
              window.location.href = `/${locale}/login`;
            }
            return Promise.reject(refreshError);
          }
        }

        if (
          error.response?.data &&
          typeof error.response.data === 'object' &&
          error.response.data !== null
        ) {
          return Promise.reject(
            new ApiError(error.response.data as Record<string, unknown>)
          );
        }

        return Promise.reject(error);
      }
    );
  }

  private async getOrStartRefresh(): Promise<string> {
    if (this.refreshPromise) {
      return this.refreshPromise;
    }

    const { refreshToken, setTokens } = useAuthStore.getState();
    if (!refreshToken) {
      throw new Error('No refresh token available');
    }

    this.refreshPromise = this.refreshAccessToken(refreshToken)
      .then((response) => {
        const { accessToken: newAccessToken, refreshToken: newRefreshToken } =
          response.data.data;
        setTokens(newAccessToken, newRefreshToken);
        return newAccessToken as string;
      })
      .finally(() => {
        this.refreshPromise = null;
      });

    return this.refreshPromise;
  }

  private async refreshAccessToken(refreshToken: string) {
    return axios.post(`${API_BASE_URL}/auth/refresh`, { refreshToken });
  }

  public getClient(): AxiosInstance {
    return this.client;
  }
}

export const apiClient = new ApiClient().getClient();
export default apiClient;

