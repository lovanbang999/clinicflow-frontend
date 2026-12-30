'use client';

import { useTranslations } from 'next-intl';
import { CheckIcon } from '@phosphor-icons/react';
import { StaffPage } from '@/components/clinic/StaffPage';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { useNotifications } from '../hooks/useNotifications';
import { NotificationList } from './NotificationList';

export function BaseNotificationPage() {
  const { notifications, unreadCount, markAsRead, markAllAsRead, loading } = useNotifications();
  const t = useTranslations('common.notifications');

  return (
    <StaffPage
      title={t('title')}
      subtitle={unreadCount > 0 ? t('unreadCount', { count: unreadCount }) : t('noUnread')}
      actions={
        unreadCount > 0 && (
          <Button variant="secondary" onClick={() => void markAllAsRead()}>
            <Icon icon={CheckIcon} size={18} />
            {t('markAllAsRead')}
          </Button>
        )
      }
    >
      <section className="max-w-3xl rounded-2xl bg-card p-2 shadow-card">
        <NotificationList notifications={notifications} markAsRead={markAsRead} isLoading={loading} />
      </section>
    </StaffPage>
  );
}
