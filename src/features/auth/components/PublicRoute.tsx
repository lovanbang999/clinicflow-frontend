'use client';

import { useEffect } from 'react';
import { useLocale } from 'next-intl';
import { usePathname, useRouter } from '@/i18n/navigation';
import { languageAfterSignIn } from '@/lib/api/locale';
import { landingPath } from '@/lib/auth/landing';
import { useAuthStore } from '@/lib/store/authStore';
import { FullPageLoading } from './FullPageLoading';

/** Sign-in pages: whoever is signed in already goes on to their own screen. */
export function PublicRoute({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const locale = useLocale();
  const user = useAuthStore((state) => state.user);
  const isReady = useAuthStore((state) => state._hasHydrated);

  const isChangingPassword = pathname === '/change-password';
  const mustLeave = isChangingPassword
    ? !user?.isPasswordTemp
    : user !== null;

  useEffect(() => {
    if (!isReady || !mustLeave) return;
    const callbackUrl = new URLSearchParams(window.location.search).get('callbackUrl');
    if (!user) return router.replace('/login');
    router.replace(landingPath(user, callbackUrl), {
      locale: languageAfterSignIn(user.locale, locale),
    });
  }, [isReady, mustLeave, user, router, locale]);

  return !isReady || mustLeave ? <FullPageLoading /> : children;
}
