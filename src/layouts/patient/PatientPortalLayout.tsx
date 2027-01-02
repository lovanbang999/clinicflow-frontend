'use client';

import { LearningNotice } from '@/components/shared/LearningNotice';
import { SessionGate } from '@/features/auth/components/SessionGate';
import { PatientPortalFooter } from './PatientPortalFooter';
import { PatientPortalHeader } from './PatientPortalHeader';
import { PatientTabBar } from './PatientTabBar';

interface PatientPortalLayoutProps {
  /** The owner can switch the assistant off. */
  hasAssistant: boolean;
  children: React.ReactNode;
}

export function PatientPortalLayout({ hasAssistant, children }: PatientPortalLayoutProps) {
  return (
    <SessionGate accountType="PATIENT">
      {(user) => (
        <div className="flex min-h-dvh flex-col bg-canvas">
          <LearningNotice />
          <PatientPortalHeader user={user} hasAssistant={hasAssistant} />
          <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-4 md:px-6 md:py-6">{children}</main>
          <PatientPortalFooter />
          <PatientTabBar />
        </div>
      )}
    </SessionGate>
  );
}
