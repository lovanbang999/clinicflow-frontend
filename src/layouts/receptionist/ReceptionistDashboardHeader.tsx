'use client';

import { useTranslations } from 'next-intl';
import { usePathname } from 'next/navigation';
import { DashboardHeader } from '../shared/DashboardHeader';
import { findActiveNavItem } from '../shared/navigation';
import { NAV_ITEMS } from './ReceptionistDashboardSidebar';

export function ReceptionistDashboardHeader() {
  const t = useTranslations('receptionistLayout');
  const activeItem = findActiveNavItem(NAV_ITEMS, usePathname());

  return (
    <DashboardHeader
      title={t(activeItem?.key ?? 'dashboard')}
      fallbackName={t('title')}
      fallbackInitials="RC"
      roleClassName="uppercase"
    />
  );
}
