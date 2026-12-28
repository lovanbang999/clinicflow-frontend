'use client';

import { useTranslations } from 'next-intl';
import { usePathname } from 'next/navigation';
import { DashboardHeader } from '../shared/DashboardHeader';
import { findActiveNavItem } from '../shared/navigation';
import { NAV_ITEMS_TECHNICIAN } from './TechnicianDashboardSidebar';

export function TechnicianDashboardHeader() {
  const t = useTranslations('technicianWorklist');
  const activeItem = findActiveNavItem(NAV_ITEMS_TECHNICIAN, usePathname());

  return (
    <DashboardHeader
      title={t(activeItem?.key ?? 'dashboard')}
      fallbackName={t('title')}
      fallbackInitials="TE"
      roleClassName="uppercase"
    />
  );
}
