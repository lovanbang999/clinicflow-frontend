'use client';

import { SessionGate } from '@/features/auth/components/SessionGate';
import { usePathname } from '@/i18n/navigation';
import { cn } from '@/lib/utils';
import { PatientPortalFooter } from './PatientPortalFooter';
import { PatientPortalHeader } from './PatientPortalHeader';
import { PatientTabBar } from './PatientTabBar';

export function PatientPortalLayout({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  // The chat fills the screen and scrolls by itself
  const isChat = path.startsWith('/patient/chat');

  return (
    <SessionGate accountType="PATIENT">
      {(user) => (
        <div className={cn('flex flex-col bg-canvas', isChat ? 'h-dvh overflow-hidden' : 'min-h-dvh')}>
          <PatientPortalHeader user={user} className={isChat ? 'max-md:hidden' : undefined} />
          <main
            className={
              isChat
                ? 'flex min-h-0 flex-1 flex-col'
                : 'mx-auto w-full max-w-6xl flex-1 px-4 py-4 md:px-6 md:py-6'
            }
          >
            {children}
          </main>
          {!isChat && <PatientPortalFooter />}
          {!isChat && <PatientTabBar />}
        </div>
      )}
    </SessionGate>
  );
}
