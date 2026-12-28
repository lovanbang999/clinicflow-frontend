'use client';

import { useTranslations } from 'next-intl';
import { usePathname } from 'next/navigation';
import { DashboardHeader } from '../shared/DashboardHeader';
import { findActiveNavItem } from '../shared/navigation';
import { NAV_ITEMS_DOCTOR } from './DoctorDashboardSidebar';

export function DoctorDashboardHeader() {
  const t = useTranslations('doctorLayout');
  const activeItem = findActiveNavItem(NAV_ITEMS_DOCTOR, usePathname());

  return (
    <DashboardHeader
      title={t(activeItem?.key ?? 'dashboard')}
      fallbackName={t('title')}
      fallbackInitials="DR"
      roleClassName="uppercase"
    />
  );
}
