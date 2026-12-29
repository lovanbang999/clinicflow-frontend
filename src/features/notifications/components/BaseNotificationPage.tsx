'use client';

import { ArrowLeftIcon, BellIcon, CheckIcon } from '@phosphor-icons/react';
import { useNotifications } from '@/features/notifications/hooks/useNotifications';
import { NotificationList } from './NotificationList';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { useRouter } from '@/i18n/navigation';

export function BaseNotificationPage() {
  const { notifications, unreadCount, markAsRead, markAllAsRead, loading } = useNotifications();
  const t = useTranslations('common.notifications');
  const router = useRouter();

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      {/* Header section with breadcrumbs logic */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div className="space-y-2">
          <button 
            onClick={() => router.back()}
            className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-primary transition-colors group cursor-pointer"
          >
            <ArrowLeftIcon className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
            {t('back')}
          </button>
          
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-primary flex items-center justify-center shadow-lg">
              <BellIcon className="w-6 h-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-foreground tracking-tight">
                {t('title')}
              </h1>
              <p className="text-muted-foreground font-medium">
                {unreadCount > 0 
                  ? t('unreadCount', { count: unreadCount }) 
                  : t('noUnread')
                }
              </p>
            </div>
          </div>
        </div>

        {unreadCount > 0 && (
          <Button
            onClick={() => markAllAsRead()}
            variant="outline"
            size="sm"
            className="rounded-xl border-border hover:bg-surface flex items-center gap-2 font-semibold h-10 px-4 transition-all"
          >
            <CheckIcon className="w-4 h-4 text-primary" />
            {t('markAllAsRead')}
          </Button>
        )}
      </div>

      {/* Main Content Card */}
      <div className="bg-card rounded-3xl border border-border shadow-xl overflow-hidden backdrop-blur-xl">
        <NotificationList 
          notifications={notifications} 
          markAsRead={markAsRead} 
          isLoading={loading}
          className="divide-y-0 gap-1.5 p-2"
        />
      </div>
    </div>
  );
}
