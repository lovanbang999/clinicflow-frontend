import { useTranslations } from 'next-intl';
import { CalendarBlankIcon, QueueIcon } from '@phosphor-icons/react';
import { getQueueTab } from '@/features/queue/utils/queue-tab';
import { BookingStatus } from '@/types';
import type { TaskStyle } from './DoctorQueueCardStyles';

export function TaskBadge({
  tab,
  isSpecialistExam,
  isResultsReady,
  style,
}: {
  tab: ReturnType<typeof getQueueTab>;
  isSpecialistExam?: boolean;
  isResultsReady: boolean;
  style: TaskStyle;
}) {
  const t = useTranslations('doctorWorkspace.queueView');

  const getLabel = () => {
    if (tab === BookingStatus.COMPLETED) return t('stats.completed');
    if (tab === BookingStatus.NO_SHOW) return t('stats.noShow');
    if (tab === 'IN_EXAM') return t('stats.inExam');
    if (tab === 'WAITING_RESULTS') return isResultsReady ? t('status.resultsReady') : t('stats.waitingResults');
    return isSpecialistExam ? t('status.awaitingExam') : t('status.awaitingConsultation');
  };

  return (
    <span className={`flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-bold border ${style.labelBg}`}>
      {style.icon}
      {getLabel()}
    </span>
  );
}

export function BookingCode({ code }: { code?: string }) {
  return (
    <span className="px-2 py-0.5 rounded-lg bg-muted text-muted-ink text-xs font-mono tracking-tight border border-input">
      {code}
    </span>
  );
}

export function BookingTypeBadge({ isPreBooked }: { isPreBooked?: boolean }) {
  const t = useTranslations('doctorWorkspace.queueView');
  return isPreBooked ? (
    <span className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-soft text-primary text-xs font-bold border border-primary/25">
      <CalendarBlankIcon size={10} weight="fill" />
      {t('status.preBooked')}
    </span>
  ) : (
    <span className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-surface text-done text-xs font-bold border border-done/25">
      <QueueIcon size={10} weight="fill" />
      {t('status.walkIn')}
    </span>
  );
}

export function UrgentBadge({ minutes }: { minutes?: number }) {
  const t = useTranslations('doctorWorkspace.queueView');
  return (
    <span className="px-2 py-0.5 rounded-md bg-destructive-soft text-destructive text-xs font-bold border border-destructive/25 animate-pulse">
      {t('waitingTooLong', { minutes: minutes ?? 0 })}
    </span>
  );
}
