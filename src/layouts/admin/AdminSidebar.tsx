'use client';

import { useTranslations } from 'next-intl';
import {
  CalendarBlankIcon,
  ChartBarIcon,
  CurrencyCircleDollarIcon,
  DoorIcon,
  FolderIcon,
  GearSixIcon,
  IdentificationBadgeIcon,
  PillIcon,
  SquaresFourIcon,
  StethoscopeIcon,
  SyringeIcon,
  WheelchairIcon,
} from '@phosphor-icons/react';
import { DashboardSidebar } from '../shared/DashboardSidebar';
import type { NavItem } from '../shared/navigation';

export const NAV_ITEMS: NavItem[] = [
  { key: 'dashboard',         href: '/admin',                 icon: SquaresFourIcon,          exact: true },
  { key: 'userManagement',    href: '/admin/users',           icon: IdentificationBadgeIcon,  exact: false },
  { key: 'doctorManagement',  href: '/admin/doctors',         icon: StethoscopeIcon,          exact: false },
  { key: 'patientManagement', href: '/admin/patients',        icon: WheelchairIcon,           exact: false },
  { key: 'serviceManagement', href: '/admin/services',        icon: SyringeIcon,              exact: false },
  { key: 'medicineManagement',href: '/admin/medicines',       icon: PillIcon,                 exact: false },
  { key: 'schedules',         href: '/admin/schedules',       icon: CalendarBlankIcon,        exact: false },
  { key: 'roomManagement',    href: '/admin/rooms',           icon: DoorIcon,                 exact: false },
  { key: 'billingManagement', href: '/admin/invoices',        icon: CurrencyCircleDollarIcon, exact: false },
  { key: 'analytics',         href: '/admin/analytics',       icon: ChartBarIcon,             exact: false },
  { key: 'revenueReport',     href: '/admin/revenue-report',  icon: FolderIcon,               exact: false },
  { key: 'settings',          href: '/admin/settings',        icon: GearSixIcon,              exact: false },
];

interface AdminSidebarProps {
  onNavItemClick?: () => void;
}

export default function AdminSidebar({ onNavItemClick }: AdminSidebarProps) {
  const t = useTranslations('adminLayout');

  return (
    <DashboardSidebar
      items={NAV_ITEMS}
      tagline={t('healthcare')}
      logoutLabel={t('logout')}
      getItemLabel={(item) => t(`nav.${item.key}`)}
      onNavItemClick={onNavItemClick}
    />
  );
}
