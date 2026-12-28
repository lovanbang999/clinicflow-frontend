'use client';

import { useTranslations } from 'next-intl';
import {
  ClockIcon,
  GearIcon,
  ListChecksIcon,
  SquaresFourIcon,
} from '@phosphor-icons/react';
import { DashboardSidebar } from '../shared/DashboardSidebar';
import type { NavItem } from '../shared/navigation';

export const NAV_ITEMS_TECHNICIAN: NavItem[] = [
  { key: 'dashboard',   href: '/technician',               icon: SquaresFourIcon, exact: true },
  { key: 'labWorklist', href: '/technician/lab-worklist',  icon: ListChecksIcon,  exact: false },
  { key: 'history',     href: '/technician/history',       icon: ClockIcon,       exact: false },
  { key: 'settings',    href: '/technician/settings',      icon: GearIcon,        exact: false },
];

export function TechnicianDashboardSidebar() {
  const t = useTranslations('technicianWorklist');
  const tCommon = useTranslations('common');

  return (
    <DashboardSidebar
      items={NAV_ITEMS_TECHNICIAN}
      tagline={t('sidebar.healthcare')}
      logoutLabel={tCommon('menu.logout')}
      getItemLabel={(item) => t(item.key)}
    />
  );
}
