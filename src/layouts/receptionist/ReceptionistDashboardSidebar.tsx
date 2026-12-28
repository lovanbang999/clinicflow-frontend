'use client';

import { useTranslations } from 'next-intl';
import {
  CalendarIcon,
  ChartLineIcon,
  ClipboardIcon,
  ClockIcon,
  FlaskIcon,
  GearIcon,
  HouseIcon,
  ReceiptIcon,
  UserIcon,
} from '@phosphor-icons/react';
import { DashboardSidebar } from '../shared/DashboardSidebar';
import type { NavItem } from '../shared/navigation';

export const NAV_ITEMS: NavItem[] = [
  { key: 'dashboard',       href: '/receptionist',                 icon: HouseIcon,     exact: true },
  { key: 'checkIn',         href: '/receptionist/check-in',        icon: ClipboardIcon, exact: false },
  { key: 'walkinBooking',   href: '/receptionist/walkin-booking',  icon: CalendarIcon,  exact: false },
  { key: 'billing',         href: '/receptionist/billing',         icon: ReceiptIcon,   exact: false },
  { key: 'patients',        href: '/receptionist/patients',        icon: UserIcon,      exact: false },
  { key: 'queue',           href: '/receptionist/queue',           icon: ClockIcon,     exact: false },
  { key: 'labs',            href: '/receptionist/labs',            icon: FlaskIcon,     exact: false },
  { key: 'reports',         href: '/receptionist/reports',         icon: ChartLineIcon, exact: false },
  { key: 'settings',        href: '/receptionist/settings',        icon: GearIcon,      exact: false },
];

export function ReceptionistDashboardSidebar() {
  const t = useTranslations('receptionistLayout');
  const tCommon = useTranslations('common');

  return (
    <DashboardSidebar
      items={NAV_ITEMS}
      tagline={t('healthcare')}
      logoutLabel={tCommon('menu.logout')}
      getItemLabel={(item) => t(item.key)}
    />
  );
}
