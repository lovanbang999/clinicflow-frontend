'use client';

import { CalendarXIcon, CheckCircleIcon, FirstAidKitIcon, UserIcon, XCircleIcon } from '@phosphor-icons/react';
import { useTranslations } from 'next-intl';
import { useNotifications } from '@/features/notifications/hooks/useNotifications';
import { useFormat } from '@/hooks/useFormat';

const OTHER = { icon: FirstAidKitIcon, color: 'bg-lab-soft text-lab' };
const LOOKS: Record<string, typeof OTHER> = {
  OFF_DAY_REQUESTED: { icon: CalendarXIcon, color: 'bg-warn-soft text-warn' },
  OFF_DAY_APPROVED: { icon: CheckCircleIcon, color: 'bg-done-soft text-done' },
  OFF_DAY_REJECTED: { icon: XCircleIcon, color: 'bg-destructive-soft text-destructive' },
};

export function AdminRecentActivity() {
  const formats = useFormat();
  const t = useTranslations('adminOverview.recentActivity');
  const { notifications, loading } = useNotifications();

  // Filter for admin activity only
  const adminActivities = notifications
    .filter((n) => n.type === 'ADMIN_ACTIVITY')
    .slice(0, 8); // Showing latest 8

  return (
    <div className="bg-card rounded-2xl p-6 border border-border shadow-sm">
      <div className="flex justify-between items-center mb-5">
        <div>
          <h3 className="text-base font-bold text-foreground">{t('title')}</h3>
          <p className="text-muted-foreground text-xs font-medium mt-0.5">
            {t('subtitle')}
          </p>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-40">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      ) : adminActivities.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-10 text-center">
          <div className="size-12 rounded-full bg-surface flex items-center justify-center mb-3">
            <UserIcon weight="fill" className="text-muted-foreground text-2xl" />
          </div>
          <p className="text-sm text-muted-foreground">{t('noActivity')}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3.5">
          {adminActivities.map((activity) => {
            const { icon: Icon, color } = LOOKS[activity.code ?? ''] ?? OTHER;
            return (
              <div key={activity.id} className="flex items-start gap-3">
                <div
                  className={`size-8 rounded-xl flex items-center justify-center shrink-0 ${color}`}
                >
                  <Icon weight="fill" className="text-[16px]" />
                </div>
                <div className="flex-1 min-w-0 pt-0.5">
                  <p className="text-sm font-semibold text-foreground truncate">
                    {activity.content}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {activity.title} •{' '}
                    {formats.ago(activity.createdAt)}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
