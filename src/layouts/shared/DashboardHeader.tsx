'use client';

import { SidebarSimpleIcon } from '@phosphor-icons/react';
import { LanguageSwitcher } from '@/components/shared/LanguageSwitcher';
import { useAuthStore } from '@/lib/store/authStore';
import { useUIStore } from '@/lib/store/uiStore';
import { cn } from '@/lib/utils';
import { getLeadingInitials } from '@/lib/utils/helpers';
import { NotificationBell } from '@/features/notifications/components/NotificationBell';

interface DashboardHeaderProps {
  title: string;
  /** Shown while the user profile has not loaded. */
  fallbackName: string;
  fallbackInitials: string;
  titleClassName?: string;
  roleClassName?: string;
}

export function DashboardHeader({
  title,
  fallbackName,
  fallbackInitials,
  titleClassName,
  roleClassName,
}: DashboardHeaderProps) {
  const { user } = useAuthStore();
  const { toggleSidebarCollapsed } = useUIStore();
  const initials = user?.fullName ? getLeadingInitials(user.fullName) : fallbackInitials;

  return (
    <header className="h-20 bg-white border-b border-[#e5e7eb] flex items-center justify-between px-4 sm:px-6 shrink-0">
      {/* Left: Toggle + Title */}
      <div className="flex items-center gap-3">
        <button
          onClick={toggleSidebarCollapsed}
          className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors cursor-pointer"
          aria-label="Toggle sidebar"
        >
          <SidebarSimpleIcon size={22} weight="regular" />
        </button>
        <h2 className={cn('text-[#111518] text-xl font-bold tracking-tight', titleClassName)}>
          {title}
        </h2>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-5">
        <LanguageSwitcher />

        {/* Notifications */}
        <NotificationBell />

        {/* User profile */}
        <div className="flex items-center gap-3 pl-5 border-l border-[#e5e7eb]">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-bold text-[#111518] leading-none">
              {user?.fullName || fallbackName}
            </p>
            <p className={cn('text-xs text-[#64748b] font-medium mt-1', roleClassName)}>{user?.role}</p>
          </div>
          <div className="size-10 rounded-full bg-[#1392ec]/10 border-2 border-[#1392ec]/20 flex items-center justify-center text-[#1392ec] font-bold text-sm shrink-0">
            {initials}
          </div>
        </div>
      </div>
    </header>
  );
}
