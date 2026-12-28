'use client';

import { useEffect } from 'react';
import { authApi } from '@/features/auth/api/auth';
import { isSessionOver, refreshAccessToken } from '@/lib/api/client';
import { IDLE_LIMIT_MS, idleFor } from '@/lib/auth/idle';
import { AUTH_STORAGE_KEY, useAuthStore } from '@/lib/store/authStore';

/** The access token lives in memory, so a new page asks for one with the cookie. */
async function restoreSession() {
  const { session, setAccessToken, clearAuth, setHasHydrated } =
    useAuthStore.getState();
  try {
    if (!session) return;
    if (session.accountType === 'STAFF' && idleFor() >= IDLE_LIMIT_MS) {
      await authApi.logout();
      return;
    }
    setAccessToken(await refreshAccessToken());
    const user = await authApi.getProfile();
    useAuthStore.getState().login(user, useAuthStore.getState().accessToken!);
  } catch (error) {
    // Without a connection the cookie may still be good: keep the hint
    if (isSessionOver(error)) clearAuth();
  } finally {
    setHasHydrated(true);
  }
}

export function SessionProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    void restoreSession();

    // Signing out, or in as somebody else, holds for every open tab
    const onStorage = (event: StorageEvent) => {
      if (event.key !== AUTH_STORAGE_KEY) return;
      const before = useAuthStore.getState().user?.id;
      void useAuthStore.persist.rehydrate();
      const now = useAuthStore.getState().session?.userId;
      if (before === now) return;
      if (now) window.location.reload();
      else useAuthStore.getState().clearAuth();
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  return children;
}
