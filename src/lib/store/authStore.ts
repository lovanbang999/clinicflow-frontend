import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { AccountType, User } from '@/types/user';

/** Who signed in on this browser. Not a secret: the backend never trusts it. */
export interface SessionHint {
  userId: string;
  accountType: AccountType;
}

interface AuthState {
  user: User | null;
  /** Kept in memory only. The refresh token is in a cookie scripts cannot read. */
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  /** True once a session left by the last visit was restored or ruled out. */
  _hasHydrated: boolean;
  /** The only part written to localStorage. */
  session: SessionHint | null;

  setHasHydrated: (hasHydrated: boolean) => void;
  /** Adds to what is known: `/users/me` for one does not repeat the permissions. */
  setUser: (user: User | null) => void;
  setAccessToken: (accessToken: string) => void;
  setLoading: (isLoading: boolean) => void;
  clearAuth: () => void;
  login: (user: User, accessToken: string) => void;
}

const SIGNED_OUT = {
  user: null,
  accessToken: null,
  isAuthenticated: false,
  session: null,
};

export const AUTH_STORAGE_KEY = 'auth-storage';

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      ...SIGNED_OUT,
      isLoading: false,
      _hasHydrated: false,

      setHasHydrated: (hasHydrated) => set({ _hasHydrated: hasHydrated }),
      setUser: (user) =>
        set((state) =>
          user
            ? { user: { ...state.user, ...user }, isAuthenticated: true }
            : SIGNED_OUT,
        ),
      setAccessToken: (accessToken) => set({ accessToken }),
      setLoading: (isLoading) => set({ isLoading }),
      clearAuth: () => set(SIGNED_OUT),
      login: (user, accessToken) =>
        set({
          user,
          accessToken,
          isAuthenticated: true,
          session: { userId: user.id, accountType: user.accountType },
        }),
    }),
    {
      name: AUTH_STORAGE_KEY,
      // Version 0 kept both tokens and the profile here: the new version drops them
      version: 1,
      migrate: () => ({ session: null }),
      storage: createJSONStorage(() => localStorage),
      partialize: ({ session }) => ({ session }),
    },
  ),
);
