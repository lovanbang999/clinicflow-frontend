'use client';

import { useEffect } from 'react';
import { usePathname, useRouter } from '@/i18n/navigation';
import { homeOf } from '@/lib/auth/landing';
import { useAuthStore } from '@/lib/store/authStore';
import type { AccountType, User } from '@/types/user';
import { FullPageLoading } from './FullPageLoading';

interface SessionGateProps {
  accountType: AccountType;
  children: (user: User) => React.ReactNode;
}

/** Shows its content only to a signed-in person of this kind, and sends others away. */
export function SessionGate({ accountType, children }: SessionGateProps) {
  const router = useRouter();
  const pathname = usePathname();
  const user = useAuthStore((state) => state.user);
  const isReady = useAuthStore((state) => state._hasHydrated);
  const isAllowed =
    isReady && user?.accountType === accountType && !user.isPasswordTemp;

  useEffect(() => {
    if (!isReady || isAllowed) return;
    if (!user) {
      const page = accountType === 'STAFF' ? '/staff/login' : '/login';
      const back = encodeURIComponent(pathname + window.location.search);
      router.replace(`${page}?callbackUrl=${back}`);
    } else {
      router.replace(user.isPasswordTemp ? '/change-password' : homeOf(user));
    }
  }, [isReady, isAllowed, user, accountType, pathname, router]);

  return isAllowed ? children(user) : <FullPageLoading />;
}
