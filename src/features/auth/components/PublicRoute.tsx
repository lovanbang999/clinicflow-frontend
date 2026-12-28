'use client';

import { useEffect } from 'react';
import { usePathname, useRouter } from '@/i18n/navigation';
import { landingPath } from '@/lib/auth/landing';
import { useAuthStore } from '@/lib/store/authStore';
import { FullPageLoading } from './FullPageLoading';

/** Sign-in pages: whoever is signed in already goes on to their own screen. */
export function PublicRoute({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const user = useAuthStore((state) => state.user);
  const isReady = useAuthStore((state) => state._hasHydrated);

  const isChangingPassword = pathname === '/change-password';
  const mustLeave = isChangingPassword
    ? !user?.isPasswordTemp
    : user !== null;

  useEffect(() => {
    if (!isReady || !mustLeave) return;
    const callbackUrl = new URLSearchParams(window.location.search).get('callbackUrl');
    router.replace(user ? landingPath(user, callbackUrl) : '/login');
  }, [isReady, mustLeave, user, router]);

  return !isReady || mustLeave ? <FullPageLoading /> : children;
}
