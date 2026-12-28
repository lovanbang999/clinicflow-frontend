'use client';

import { useTranslations } from 'next-intl';
import { usePathname } from 'next/navigation';
import { NAV_ITEMS } from './AdminSidebar';
import { DashboardHeader } from '../shared/DashboardHeader';
import { findActiveNavItem } from '../shared/navigation';

export default function AdminHeader() {
  const t = useTranslations('adminLayout');
  const activeItem = findActiveNavItem(NAV_ITEMS, usePathname());
  const title =
    activeItem && activeItem.key !== 'dashboard' ? t(`nav.${activeItem.key}`) : t('dashboard');

  return (
    <DashboardHeader
      title={title}
      fallbackName={t('title')}
      fallbackInitials="AD"
      titleClassName="text-lg sm:text-xl truncate max-w-[150px] sm:max-w-none"
    />
  );
}
