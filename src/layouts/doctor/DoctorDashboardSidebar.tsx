'use client';

import { useTranslations } from 'next-intl';
import {
  CalendarCheckIcon,
  ChartBarIcon,
  GearIcon,
  HouseIcon,
  UsersIcon,
} from '@phosphor-icons/react';
import { DashboardSidebar } from '../shared/DashboardSidebar';
import type { NavItem } from '../shared/navigation';

export const NAV_ITEMS_DOCTOR: NavItem[] = [
  { key: 'dashboard', href: '/doctor',           icon: HouseIcon,         exact: true },
  { key: 'patients',  href: '/doctor/patients',  icon: UsersIcon,         exact: false },
  { key: 'schedule',  href: '/doctor/schedule',  icon: CalendarCheckIcon, exact: false },
  { key: 'analytics', href: '/doctor/analytics', icon: ChartBarIcon,      exact: false },
  { key: 'settings',  href: '/doctor/settings',  icon: GearIcon,          exact: false },
];

export function DoctorDashboardSidebar() {
  const t = useTranslations('doctorLayout');
  const tCommon = useTranslations('common');

  return (
    <DashboardSidebar
      items={NAV_ITEMS_DOCTOR}
      tagline={t('healthcare')}
      logoutLabel={tCommon('menu.logout')}
      getItemLabel={(item) => t(item.key)}
      fallbackItem={NAV_ITEMS_DOCTOR[0]}
    />
  );
}
