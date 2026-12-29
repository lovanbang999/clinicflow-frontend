'use client';

import { useState, useMemo } from 'react';
import { useTranslations, type Locale } from 'next-intl';
import { InfoIcon, SpinnerIcon, ClipboardTextIcon } from '@phosphor-icons/react';
import type { QueueRecord } from '@/features/queue/api/queue';
import { BookingStatus } from '@/types';
import { getQueueTab } from '@/features/queue/utils/queue-tab';
import { DoctorQueueCard } from './DoctorQueueCard';
import { DoctorStatsPanel } from './DoctorStatsPanel';
import { MedicalReport } from '@/features/medical-records/components/MedicalReport';
import { medicalRecordsApi, type VisitResultsResponse } from '@/features/medical-records/api/medical-records';
import { QueueStatusTabs, type FilterType } from './QueueStatusTabs';
import { QueueTaskFilters, type TaskTypeFilter } from './QueueTaskFilters';
import { GroupedQueueList } from './GroupedQueueList';
import { useClinicProfile } from '@/features/settings/hooks/useClinicProfile';
import { useErrorText } from '@/hooks/useErrorText';
import { loadPaperTexts, PaperLanguage, type PaperTexts } from '@/components/clinic/PaperLanguage';
import { toast } from 'sonner';


interface DoctorQueueViewProps {
  queueItems: QueueRecord[];
  isLoading: boolean;
  isConnected: boolean;
  onCallPatient: (bookingId: string) => void;
  onEnterExam: (bookingId: string) => void;
  roomLabel?: string;
  avgWaitMins?: number;
}

export function DoctorQueueView({
  queueItems,
  isLoading,
  isConnected,
  onCallPatient,
  onEnterExam,
  avgWaitMins = 0,
}: DoctorQueueViewProps) {
  const t = useTranslations('doctorWorkspace.queueView');
  const { errorText } = useErrorText();

  // Logic for counts
  const stats = useMemo(() => {
    const count = (tab: ReturnType<typeof getQueueTab>) => queueItems.filter((item) => getQueueTab(item) === tab).length;
    return {
      inExam: count('IN_EXAM'),
      waitingResults: count('WAITING_RESULTS'),
      waiting: count(BookingStatus.CHECKED_IN),
      completed: count(BookingStatus.COMPLETED),
      noShow: count(BookingStatus.NO_SHOW),
    };
  }, [queueItems]);

  const [activeFilter, setActiveFilter] = useState<FilterType>(BookingStatus.CHECKED_IN);
  const [taskTypeFilter, setTaskTypeFilter] = useState<TaskTypeFilter>('ALL');
  useClinicProfile(); // Loaded early, so it is ready when printing starts.
  const [selectedPrintRecord, setSelectedPrintRecord] = useState<{
    record: VisitResultsResponse;
    texts: PaperTexts;
  } | null>(null);

  const handleDirectPrint = async (record: QueueRecord, language: Locale) => {
    try {
      const [fullRecord, texts] = await Promise.all([
        medicalRecordsApi.getVisitResults(record.bookingId, language),
        loadPaperTexts(language),
      ]);
      // The access log has to know before anything leaves the printer
      await medicalRecordsApi.logPrint(record.bookingId);
      setSelectedPrintRecord({ record: fullRecord, texts });
      setTimeout(() => {
        window.print();
        setTimeout(() => setSelectedPrintRecord(null), 1000);
      }, 500);
    } catch (error) {
      toast.error(errorText(error));
    }
  };

  const filteredItems = useMemo(() => {
    return queueItems.filter(q => {
      if (getQueueTab(q) !== activeFilter) return false;

      if (taskTypeFilter === 'CONSULTATION') return !q.isVisitServiceOrder;
      if (taskTypeFilter === 'EXAMINATION') return !!q.isVisitServiceOrder;
      return true;
    });
  }, [queueItems, activeFilter, taskTypeFilter]);

  const queueVersion = queueItems
    .map(({ booking }) => `${booking.id}:${booking.status}:${booking.medicalRecord?.visitStep ?? ''}`)
    .join();

  const isCheckedInTab = activeFilter === BookingStatus.CHECKED_IN;
  const hasResultsReady = useMemo(() => {
    return filteredItems.some(item => item.booking.medicalRecord?.visitStep === 'RESULTS_READY');
  }, [filteredItems]);


  return (
    <div className="flex flex-col flex-1 min-w-0 bg-surface text-foreground overflow-y-auto no-scrollbar print:overflow-visible print:h-auto print:bg-card" id="queue-mode">
      <div className="p-8 mx-auto w-full print:hidden">
        <section className="mb-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-6">
                <h3 className="font-bold text-2xl text-foreground tracking-tight">{t('title')}</h3>
                {isConnected && <ConnectionBadge label={t('live')} />}
              </div>

              <DoctorStatsPanel avgWaitMins={avgWaitMins} queueVersion={queueVersion} />

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mt-8">
                <QueueStatusTabs active={activeFilter} onChange={setActiveFilter} stats={stats} />
                <QueueTaskFilters active={taskTypeFilter} onChange={setTaskTypeFilter} />
              </div>
            </div>
          </div>
        </section>


        <div className="space-y-4">
          {isLoading ? (
            <LoadingState />
          ) : filteredItems.length === 0 ? (
            <EmptyState message={t('emptyTab')} />
          ) : (
            <div className="flex flex-col gap-4">
              {isCheckedInTab && hasResultsReady ? (
                <GroupedQueueList
                  items={filteredItems}
                  inExamCount={stats.inExam}
                  onCall={onCallPatient}
                  onEnterExam={onEnterExam}
                  onPrint={handleDirectPrint}
                />
              ) : (
                filteredItems.map((item, index) => (
                  <DoctorQueueCard
                    key={item.id}
                    item={item}
                    onCall={onCallPatient}
                    onEnterExam={onEnterExam}
                    onPrint={(language) => handleDirectPrint(item, language)}
                    isCallDisabled={stats.inExam > 0 || (isCheckedInTab && index > 0)}
                  />
                ))
              )}
            </div>
          )}
        </div>

        {isCheckedInTab && filteredItems.length > 0 && <InfoNote />}
      </div>

      {selectedPrintRecord && (
        <PaperLanguage texts={selectedPrintRecord.texts}>
          <MedicalReport record={selectedPrintRecord.record} />
        </PaperLanguage>
      )}
    </div>
  );
}

function ConnectionBadge({ label }: { label: string }) {
  return (
    <span className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-done-soft text-done text-xs font-medium border border-done/25">
      <span className="w-1.5 h-1.5 bg-done rounded-full animate-pulse"></span>
      {label}
    </span>
  );
}

function LoadingState() {
  return (
    <div className="border-2 border-dashed border-input rounded-2xl py-20 flex flex-col items-center justify-center text-muted-ink bg-card/50">
      <SpinnerIcon size={40} className="animate-spin text-primary mb-3" />
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="border-2 border-dashed border-input rounded-2xl py-20 flex items-center justify-center text-muted-ink bg-card/50">
      <div className="flex flex-col items-center">
        <ClipboardTextIcon size={56} className="mb-4 opacity-20" />
        <p className="text-sm font-bold tracking-tight">{message}</p>
      </div>
    </div>
  );
}

function InfoNote() {
  const t = useTranslations('doctorWorkspace.queueView');
  return (
    <div className="mt-12 bg-soft p-6 rounded-2xl flex items-start gap-4 border border-primary/25">
      <div className="w-10 h-10 rounded-xl bg-card flex items-center justify-center text-primary shrink-0 shadow-sm border border-primary/25">
        <InfoIcon size={22} weight="fill" />
      </div>
      <div className="flex-1">
        <p className="text-sm font-medium text-foreground leading-relaxed">
          {t.rich('infoNote', {
            strong: (chunks) => <span className="font-bold text-primary underline underline-offset-4 decoration-primary">{chunks}</span>,
          })}
        </p>
      </div>
    </div>
  );
}
