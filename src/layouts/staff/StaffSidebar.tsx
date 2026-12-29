'use client';

import { useUIStore } from '@/lib/store/uiStore';
import { cn } from '@/lib/utils';
import type { User } from '@/types/user';
import { StaffNav } from './StaffNav';

/** Wide screens only. Phones open the same menu as a drawer, see `StaffHeader`. */
export function StaffSidebar({ user }: { user: User }) {
  const isCollapsed = useUIStore((state) => state.isSidebarCollapsed);

  return (
    <aside
      className={cn(
        'no-scrollbar my-3 ml-3 hidden shrink-0 overflow-y-auto rounded-3xl bg-glass p-3 shadow-card transition-[width] duration-200 md:block print:hidden',
        isCollapsed ? 'w-[66px]' : 'w-[252px]',
      )}
    >
      <StaffNav user={user} isCollapsed={isCollapsed} />
    </aside>
  );
}
