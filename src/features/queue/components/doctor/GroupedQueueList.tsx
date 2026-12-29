'use client';

import { useTranslations } from 'next-intl';
import type { QueueRecord } from '@/features/queue/api/queue';
import { DoctorQueueCard } from './DoctorQueueCard';
import type { Locale } from 'next-intl';

interface GroupedQueueListProps {
  items: QueueRecord[];
  inExamCount: number;
  onCall: (id: string) => void;
  onEnterExam: (id: string) => void;
  onPrint: (item: QueueRecord, language: Locale) => void;
}

export function GroupedQueueList({
  items,
  inExamCount,
  onCall,
  onEnterExam,
  onPrint,
}: GroupedQueueListProps) {
  const t = useTranslations('doctorWorkspace.queueView');
  const resultsReady = items.filter((item) => item.booking.medicalRecord?.visitStep === 'RESULTS_READY');
  const otherWaiting = items.filter((item) => item.booking.medicalRecord?.visitStep !== 'RESULTS_READY');

  return (
    <div className="flex flex-col gap-4">
      {resultsReady.map((item) => (
        <DoctorQueueCard
          key={item.id}
          item={item}
          onCall={onCall}
          onEnterExam={onEnterExam}
          onPrint={(language) => onPrint(item, language)}
        />
      ))}
      <div className="flex items-center gap-4 py-2">
        <div className="h-px flex-1 bg-fill-strong" />
        <span className="text-xs font-medium text-muted-ink">
          {t('statsPanel.waitingListHeader')}
        </span>
        <div className="h-px flex-1 bg-fill-strong" />
      </div>
      {otherWaiting.map((item, index) => (
        <DoctorQueueCard
          key={item.id}
          item={item}
          onCall={onCall}
          onEnterExam={onEnterExam}
          onPrint={(language) => onPrint(item, language)}
          isCallDisabled={inExamCount > 0 || index > 0}
        />
      ))}
    </div>
  );
}
