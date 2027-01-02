'use client';

import { useTranslations } from 'next-intl';
import { CheckIcon } from '@phosphor-icons/react';
import { Surface } from '@/components/core/Surface';
import { StaffPage } from '@/components/clinic/StaffPage';
import { Button } from '@/components/core/Button';
import { Icon } from '@/components/core/Icon';
import { useNotifications } from '../hooks/useNotifications';
import { NotificationList } from './NotificationList';

interface FrameProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}

/** The list, in the frame of the part of the app it is shown in. */
export function BaseNotificationPage({
  Frame = StaffPage,
}: {
  Frame?: React.ComponentType<FrameProps>;
}) {
  const { notifications, unreadCount, markAsRead, markAllAsRead, loading } = useNotifications();
  const t = useTranslations('common.notifications');

  return (
    <Frame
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
      <Surface as="section" padding="none" className="max-w-3xl p-2">
        <NotificationList
          notifications={notifications}
          markAsRead={markAsRead}
          isLoading={loading}
        />
      </Surface>
    </Frame>
  );
}
