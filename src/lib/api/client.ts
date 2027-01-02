import axios, { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import { API_BASE_URL } from '@/lib/api/base-url';
import { useAuthStore } from '@/lib/store/authStore';
import { PSEUDO_LOCALE, routing } from '@/i18n/routing';
import { isTokenExpired, tokenUserId } from '@/lib/auth/access-token';

export { API_BASE_URL };
export const SOCKET_URL = API_BASE_URL.replace(/\/api\/?$/, '');

export class ApiError extends Error {
  statusCode?: number;
  messageCode?: string;
  errorCode?: string;
  errorMessage?: string;
  params?: Record<string, string | number>;
  /** What is wrong with each field of the form. */
  errors?: { field: string; code: string; params?: Record<string, string | number> }[];
  data?: unknown;

  constructor(payload: Record<string, unknown>) {
    // For the console. People read the text of `messageCode` in their language
    super(String(payload.messageCode ?? payload.errorMessage ?? 'Request failed'));
    this.name = 'ApiError';
    Object.assign(this, payload);
  }
}

const AUTH_BYPASS_PATHS = [
  '/auth/login',
  '/auth/staff/login',
  '/auth/refresh',
  '/auth/logout',
  '/auth/forgot-password',
  '/auth/verify-reset-otp',
  '/auth/reset-password',
  '/auth/phone/code',
  '/auth/phone/login',
  '/auth/phone/register',
];

/** The language on screen, which is also the one the backend should answer in. */
function currentLanguage() {
  const { lang } = document.documentElement;
  return lang === PSEUDO_LOCALE ? 'en' : lang || routing.defaultLocale;
}

/** Sends somebody without a session to the sign-in page of their kind. */
function goToLogin(isStaff: boolean) {
  if (typeof window === 'undefined') return;
  const [, segment, ...rest] = window.location.pathname.split('/');
  const locale = routing.locales.find((known) => known === segment) ?? routing.defaultLocale;
  const page = isStaff ? 'staff/login' : 'login';
  const back = `/${rest.join('/')}${window.location.search}`;
  // A full load on purpose: nothing of the old session may stay in memory
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination
  window.location.href = `/${locale}/${page}?callbackUrl=${encodeURIComponent(back)}`;
}

let refreshing: Promise<string> | null = null;

async function requestNewToken(): Promise<string> {
  const response = await axios.post<{ data: { accessToken: string } }>(
    `${API_BASE_URL}/auth/refresh`,
    undefined,
    { withCredentials: true, timeout: 30000 },
  );
  const { accessToken } = response.data.data;

  // The cookie is shared by all tabs: somebody else may have signed in next door
  const { user, setAccessToken } = useAuthStore.getState();
  if (user && tokenUserId(accessToken) !== user.id) {
    window.location.reload();
    return new Promise(() => {});
  }
  setAccessToken(accessToken);
  return accessToken;
}

/**
 * Exchanges the refresh cookie for a new access token. The cookie works once,
 * so requests in this tab share one call and other tabs wait their turn.
 */
export function refreshAccessToken(): Promise<string> {
  if (refreshing) return refreshing;
  const request = async () =>
    navigator.locks
      ? await navigator.locks.request('auth-refresh', requestNewToken)
      : await requestNewToken();
  refreshing = request().finally(() => {
    refreshing = null;
  });
  return refreshing;
}

/** A token that still works, for sockets and `fetch`, which skip the client below. */
export async function getValidAccessToken(): Promise<string | null> {
  const { accessToken } = useAuthStore.getState();
  if (!accessToken || !isTokenExpired(accessToken)) return accessToken;
  return refreshAccessToken().catch(() => null);
}

/** The `auth` option of socket.io: asked again on every reconnect. */
export function socketAuth(callback: (data: { token: string | null }) => void) {
  void getValidAccessToken().then((token) => callback({ token }));
}

/** The backend refused the cookie, as opposed to not being reachable. */
export const isSessionOver = (error: unknown) =>
  axios.isAxiosError(error) &&
  (error.response?.status === 401 || error.response?.status === 403);

export const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 30000,
  withCredentials: true,
});

apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const { accessToken } = useAuthStore.getState();
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
  if (typeof document !== 'undefined' && !config.headers.has('Accept-Language')) {
    config.headers.set('Accept-Language', currentLanguage());
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const request = error.config as
      | (InternalAxiosRequestConfig & { _retry?: boolean })
      | undefined;
    const isAuthEndpoint = AUTH_BYPASS_PATHS.some((path) =>
      request?.url?.includes(path),
    );

    if (
      error.response?.status === 401 &&
      request &&
      !request._retry &&
      !isAuthEndpoint
    ) {
      request._retry = true;
      try {
        request.headers.Authorization = `Bearer ${await refreshAccessToken()}`;
      } catch (refreshError) {
        const { session, clearAuth } = useAuthStore.getState();
        if (isSessionOver(refreshError)) {
          clearAuth();
          goToLogin(session?.accountType === 'STAFF');
        }
        return Promise.reject(refreshError);
      }
      return apiClient(request);
    }

    if (error.response?.data && typeof error.response.data === 'object') {
      return Promise.reject(
        new ApiError(error.response.data as Record<string, unknown>),
      );
    }
    return Promise.reject(error);
  },
);

export default apiClient;
