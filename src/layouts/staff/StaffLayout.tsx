'use client';

import { LearningNotice } from '@/components/shared/LearningNotice';
import { SessionGate } from '@/features/auth/components/SessionGate';
import { SafetyAlerts } from '@/features/safety/components/SafetyAlerts';
import { usePathname } from '@/i18n/navigation';
import { IdleLogout } from './IdleLogout';
import { PageDenied } from './PageDenied';
import { canOpenPage } from '@/lib/auth/staff-pages';
import { StaffHeader } from './StaffHeader';
import { StaffSidebar } from './StaffSidebar';

/** One frame for all staff: the menu and the open pages follow the permissions. */
export function StaffLayout({ children }: { children: React.ReactNode }) {
  const path = usePathname();

  return (
    <SessionGate accountType="STAFF">
      {(user) => (
        <div className="flex h-[100dvh] overflow-hidden bg-canvas print:h-auto print:overflow-visible">
          <StaffSidebar user={user} />
          <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
            <LearningNotice />
            <StaffHeader user={user} />
            <main className="flex-1 overflow-y-auto">
              <SafetyAlerts />
              {canOpenPage(user, path) ? children : <PageDenied key={path} user={user} path={path} />}
            </main>
          </div>
          <IdleLogout />
        </div>
      )}
    </SessionGate>
  );
}
