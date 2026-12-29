'use client';

import { useAuthStore } from '@/lib/store/authStore';
import { DoctorWorkspace } from '@/features/queue/components/doctor/DoctorWorkspace';
import { CircleNotchIcon } from '@phosphor-icons/react';

export default function DoctorDashboardPage() {
  const { user, _hasHydrated } = useAuthStore();

  if (!_hasHydrated) {
    return (
      <div className="flex h-[50vh] w-full items-center justify-center">
        <CircleNotchIcon className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) return null;

  return (
    <DoctorWorkspace
      doctorId={user.id}
      doctorName={user.fullName}
    />
  );
}

