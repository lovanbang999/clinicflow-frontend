import { CalendarBlankIcon } from '@phosphor-icons/react';
import { Skeleton } from '@/components/ui/skeleton';
import { useDoctorTodaySchedule } from '@/features/analytics/hooks/useDoctorAnalytics';
import { STATUS_COLOR, COLORS } from './constants';
import { CardShell, StatusBadge } from './SharedComponents';
import { useTranslations } from 'next-intl';
import { useFormat } from '@/hooks/useFormat';

export function TodayTimeline() {
  const { data, isLoading } = useDoctorTodaySchedule();
  const t = useTranslations('doctorWorkspace');
  const formats = useFormat();

  const todayStr = formats.longDate(new Date());

  const pending = data.filter((d) => ['PENDING','CHECKED_IN'].includes(d.status)).length;

  return (
    <CardShell>
      <div className="flex items-start justify-between mb-4">
        <div>
          <p className="text-sm font-semibold text-foreground">{t('analytics.todayTimeline.title')}</p>
          <p className="text-xs text-muted-foreground mt-0.5 capitalize">{todayStr}</p>
        </div>
        {pending > 0 && (
          <span className="text-xs font-semibold px-2 py-1 rounded-full" style={{ background: 'var(--warn-soft)', color: COLORS.AMBER }}>
            {t('analytics.todayTimeline.pendingCount', { count: pending })}
          </span>
        )}
      </div>
      {isLoading ? (
        <div className="space-y-2">{[...Array(4)].map((_, i) => <Skeleton key={i} className="h-9 w-full rounded-xl" />)}</div>
      ) : data.length === 0 ? (
        <div className="h-32 flex flex-col items-center justify-center text-sm text-muted-foreground gap-2">
          <CalendarBlankIcon size={24} className="text-muted-foreground" />
          {t('analytics.todayTimeline.empty')}
        </div>
      ) : (
        <>
          <div className="divide-y divide-border">
            {data.map((appt) => {
              const isActive = appt.status === 'IN_PROGRESS';
              return (
                <div
                  key={appt.id}
                  className={`flex items-center gap-2.5 py-2 text-xs rounded-lg transition-colors ${isActive ? 'bg-soft px-2 -mx-2' : ''}`}
                >
                  <div className={`text-xs w-11 shrink-0 ${isActive ? 'text-primary font-semibold' : 'text-muted-foreground'}`}>
                    {appt.startTime?.slice(0, 5)}
                  </div>
                  <div className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: STATUS_COLOR[appt.status] ?? COLORS.GRAY }} />
                  <div className="flex-1 min-w-0">
                    <div className={`font-medium truncate ${isActive ? 'text-primary' : 'text-foreground'}`}>
                      {appt.patientProfile?.fullName ?? t('analytics.recentPatients.defaultPatient')}
                    </div>
                  </div>
                  <div className={`text-xs shrink-0 ${isActive ? 'text-primary' : 'text-muted-foreground'}`}>
                    {appt.service?.name ?? ''}
                  </div>
                  <StatusBadge status={appt.status} />
                </div>
              );
            })}
          </div>
          <div className="pt-3 mt-2 border-t border-border flex gap-4 text-xs text-muted-foreground">
            <span>{t('analytics.todayTimeline.remaining', { count: pending })}</span>
          </div>
        </>
      )}
    </CardShell>
  );
}
