'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  CaretDownIcon,
  CircleNotchIcon,
  ClipboardTextIcon,
  ClockCounterClockwiseIcon,
  FileTextIcon,
  XCircleIcon,
} from '@phosphor-icons/react';
import { Surface } from '@/components/core/Surface';
import { Badge } from '@/components/core/Badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Sheet, SheetContent } from '@/components/ui/sheet';
import {
  medicalRecordsApi,
  type PatientHistoryResponse,
  type VisitHistoryItem,
} from '@/features/medical-records/api/medical-records';
import { useDoctorName } from '@/hooks/useDoctorName';
import { useErrorText } from '@/hooks/useErrorText';
import { useFormat } from '@/hooks/useFormat';
import type { DoctorPatientSummary } from '@/types';
import { PatientDrawerHeader } from './PatientDrawerHeader';
import { VisitHistoryTimeline } from './VisitHistoryTimeline';

interface DoctorPatientDrawerProps {
  patient: (Pick<DoctorPatientSummary, 'id' | 'fullName'> & { patientCode?: string }) | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/** A record of before the visits has no visit and was finished with its booking. */
const endOf = ({ visit }: VisitHistoryItem) =>
  visit?.status === 'LEFT_EARLY'
    ? 'leftEarly'
    : visit?.status === 'OPEN'
      ? 'inProgress'
      : 'completed';

export function DoctorPatientDrawer({ patient, open, onOpenChange }: DoctorPatientDrawerProps) {
  const formats = useFormat();
  const t = useTranslations('doctorPatients');
  const tEmr = useTranslations('emr');
  const { errorText } = useErrorText();
  const doctorName = useDoctorName();

  const [loading, setLoading] = useState(false);
  const [historyData, setHistoryData] = useState<PatientHistoryResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [expandedVisitId, setExpandedVisitId] = useState<string | null>(null);

  const openId = open ? patient?.id : undefined;
  const [shownId, setShownId] = useState<string | undefined>(undefined);
  if (openId !== shownId) {
    setShownId(openId);
    if (openId) {
      setExpandedVisitId(null);
      setHistoryData(null);
      setError(null);
      setLoading(true);
    }
  }

  useEffect(() => {
    if (!openId) return;
    // A slow answer must not show under the name of the next patient
    let isCurrent = true;
    const fetchHistory = async () => {
      try {
        const data = await medicalRecordsApi.getPatientHistory(openId);
        if (!isCurrent) return;
        setHistoryData(data);
        if (data.visits && data.visits.length > 0) {
          setExpandedVisitId(data.visits[0].id);
        }
      } catch (err: unknown) {
        if (isCurrent) setError(errorText(err));
      } finally {
        if (isCurrent) setLoading(false);
      }
    };
    void fetchHistory();
    return () => {
      isCurrent = false;
    };
  }, [openId, errorText]);

  const formatDate = (dateString?: string) => (dateString ? formats.date(dateString) : '--');
  const getTimeOnly = (dateString?: string) => (dateString ? formats.time(dateString) : '--:--');
  const toggleVisit = (id: string) => setExpandedVisitId((prev) => (prev === id ? null : id));

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="flex w-full flex-col border-none border-l border-border bg-card p-0 shadow-float sm:max-w-[500px] md:max-w-[650px]"
      >
        <PatientDrawerHeader patient={patient} profile={historyData?.patientProfile} />

        <div className="flex-1 overflow-hidden">
          <ScrollArea className="h-full">
            <div className="space-y-10 p-8">
              {loading ? (
                <div className="flex flex-col items-center justify-center space-y-4 p-20">
                  <div className="relative">
                    <div className="h-12 w-12 rounded-full border-4 border-primary/25" />
                    <CircleNotchIcon className="absolute inset-0 h-12 w-12 animate-spin text-primary" />
                  </div>
                  <p className="animate-pulse text-xs font-medium text-muted-foreground">
                    {tEmr('visit.loading')}
                  </p>
                </div>
              ) : error ? (
                <div className="rounded-3xl border border-destructive/25 bg-destructive-soft p-8 text-center animate-in zoom-in duration-500">
                  <XCircleIcon className="mx-auto mb-4 h-10 w-10 text-destructive" />
                  <p className="text-sm font-bold text-destructive">{error}</p>
                </div>
              ) : historyData ? (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-primary/25 bg-soft text-primary shadow-sm">
                        <ClockCounterClockwiseIcon className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="mb-1 text-lg leading-none font-bold tracking-tight text-foreground uppercase">
                          {tEmr('history.timeline.historyListTitle')}
                        </h3>
                        <p className="text-xs font-medium text-muted-foreground opacity-60">
                          {historyData.visits?.length || 0}{' '}
                          {tEmr('history.timeline.visitCountPostFix')}
                        </p>
                      </div>
                    </div>
                  </div>

                  {!historyData.visits || historyData.visits.length === 0 ? (
                    <div className="space-y-4 rounded-3xl border-2 border-dashed border-border bg-surface/50 py-20 text-center">
                      <ClipboardTextIcon className="mx-auto h-10 w-10 text-muted-foreground" />
                      <p className="text-xs font-medium text-muted-foreground">
                        {t('drawer.noHistory')}
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {historyData.visits.map((visit) => {
                        const isExpanded = expandedVisitId === visit.id;
                        const isCancelled = visit.booking?.status === 'CANCELLED';
                        return (
                          <Surface
                            padding="none"
                            key={visit.id}
                            className={`group relative flex flex-col overflow-hidden border shadow-none transition-all duration-500 ${
                              isExpanded
                                ? 'scale-[1.01] border-primary/25 bg-card shadow-float ring-1 ring-primary/25'
                                : 'border-border bg-surface/50 hover:border-border hover:bg-card hover:shadow-xl'
                            }`}
                          >
                            <div
                              className="relative z-10 flex cursor-pointer items-center justify-between p-5 select-none"
                              onClick={() => toggleVisit(visit.id)}
                            >
                              <div className="flex min-w-0 items-center gap-4">
                                <div
                                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border shadow-sm transition-transform duration-500 ${
                                    isCancelled
                                      ? 'border-destructive/25 bg-destructive-soft text-destructive'
                                      : 'border-primary/25 bg-soft text-primary'
                                  }`}
                                >
                                  <FileTextIcon className="h-6 w-6" />
                                </div>
                                <div className="min-w-0">
                                  <div className="mb-1 flex items-center gap-2">
                                    <div className="text-sm font-bold tracking-tight text-foreground uppercase">
                                      {formatDate(visit.visit?.visitDate ?? visit.createdAt)}
                                    </div>
                                    <span className="h-1 w-1 rounded-full bg-fill-strong" />
                                    <span className="text-xs font-medium text-primary">
                                      {getTimeOnly(visit.visit?.arrivedAt ?? visit.createdAt)}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-2 truncate text-xs font-bold text-muted-foreground opacity-80">
                                    <span className="text-foreground">
                                      {visit.booking?.service?.name ??
                                        visit.diagnosisName ??
                                        tEmr('history.timeline.noDiagnosis')}
                                    </span>
                                    <span className="text-muted-foreground">/</span>
                                    <span className="truncate">
                                      {doctorName(
                                        visit.visit?.doctor.fullName ??
                                          visit.booking?.doctor?.fullName,
                                      )}
                                    </span>
                                  </div>
                                </div>
                              </div>

                              <div className="flex shrink-0 items-center gap-4">
                                {isCancelled ? (
                                  <Badge variant="destructive">
                                    {tEmr('history.timeline.cancelled')}
                                  </Badge>
                                ) : (
                                  <Badge variant="done">
                                    {tEmr(`history.timeline.${endOf(visit)}`)}
                                  </Badge>
                                )}
                                <div
                                  className={`flex h-8 w-8 items-center justify-center rounded-xl bg-muted transition-all duration-300 ${
                                    isExpanded
                                      ? 'rotate-180 bg-primary text-primary-foreground'
                                      : 'text-muted-foreground group-hover:bg-fill-strong group-hover:text-muted-ink'
                                  }`}
                                >
                                  <CaretDownIcon className="h-4 w-4" />
                                </div>
                              </div>
                            </div>

                            <div
                              className={`grid transition-all duration-500 ease-in-out ${
                                isExpanded
                                  ? 'grid-rows-[1fr] opacity-100'
                                  : 'grid-rows-[0fr] overflow-hidden opacity-0'
                              }`}
                            >
                              <div className="overflow-hidden">
                                <VisitHistoryTimeline visit={visit} />
                              </div>
                            </div>
                          </Surface>
                        );
                      })}
                    </div>
                  )}
                </div>
              ) : null}
            </div>
          </ScrollArea>
        </div>
      </SheetContent>
    </Sheet>
  );
}
