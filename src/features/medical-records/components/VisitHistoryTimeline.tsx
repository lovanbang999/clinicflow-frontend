'use client';

import { useTranslations } from 'next-intl';
import {
  CalendarDotsIcon,
  ClipboardTextIcon,
  DropIcon,
  HeartIcon,
  ImageIcon,
  PillIcon,
  PulseIcon,
  StethoscopeIcon,
  TestTubeIcon,
  ThermometerIcon,
  UserCircleIcon,
  XCircleIcon,
} from '@phosphor-icons/react';
import { Badge } from '@/components/ui/badge';
import { resultSummary } from '@/features/lab/utils/result-summary';
import type { VisitHistoryItem } from '@/features/medical-records/api/medical-records';
import { useMedicineUse } from '@/features/medical-records/hooks/useMedicineUse';
import { useFormat } from '@/hooks/useFormat';
import { useTestName } from '@/hooks/useTestName';

function StepIndicator({ done, current, isRed }: { done: boolean; current?: boolean; isRed?: boolean }) {
  return (
    <div
      className={`absolute top-1.5 -left-[32.5px] z-10 flex h-4 w-4 items-center justify-center rounded-full border-2 bg-card transition-all duration-300 ${
        isRed
          ? 'border-destructive bg-destructive-soft shadow-float'
          : done
            ? 'border-primary bg-primary shadow-float'
            : current
              ? 'border-warn bg-warn-soft shadow-float'
              : 'border-input'
      }`}
    >
      {done && !isRed && <div className="h-1.5 w-1.5 rounded-full bg-card animate-in zoom-in duration-300" />}
    </div>
  );
}

export function VisitHistoryTimeline({ visit }: { visit: VisitHistoryItem }) {
  const tTerm = useTranslations('ui.terms');
  const tEmr = useTranslations('emr');
  const formats = useFormat();
  const testName = useTestName();
  const medicineUse = useMedicineUse();

  const formatDate = (dateString?: string) => (dateString ? formats.date(dateString) : '--');
  const formatDateTime = (dateString?: string) => (dateString ? formats.dateTime(dateString) : '--');
  const isCancelled = visit.booking?.status === 'CANCELLED';
  const hasOrders =
    (visit.visitServiceOrders && visit.visitServiceOrders.length > 0) ||
    (visit.labOrders && visit.labOrders.length > 0);

  return (
    <div className="border-t border-border bg-surface/30 px-6 pt-2 pb-6 transition-all duration-500 animate-in fade-in slide-in-from-top-2">
      <div className="relative mt-6 space-y-8 border-l border-border pl-6">
        {/* Step 1: Booking */}
        <div className="relative">
          <StepIndicator done />
          <div className="mb-1.5 flex items-start justify-between">
            <div className="flex items-center gap-2 text-xs font-bold text-foreground">
              <CalendarDotsIcon className="h-3.5 w-3.5 text-muted-foreground" />
              {tEmr('history.timeline.booking')}
            </div>
            <div className="rounded-sm bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
              {visit.booking ? formatDate(visit.booking.bookingDate) : tEmr('history.timeline.walkIn')}
            </div>
          </div>
        </div>

        {isCancelled ? (
          <div className="relative">
            <StepIndicator done isRed />
            <div className="flex items-center gap-2 text-xs font-bold text-destructive">
              <XCircleIcon className="h-3.5 w-3.5" />
              {tEmr('history.timeline.cancelled')}
            </div>
          </div>
        ) : (
          <>
            {/* Step 2: Check-in */}
            <div className="relative">
              <StepIndicator done />
              <div className="mb-1.5 flex items-start justify-between">
                <div className="flex items-center gap-2 text-xs font-bold text-foreground">
                  <UserCircleIcon className="h-3.5 w-3.5 text-muted-foreground" />
                  {tEmr('history.timeline.checkIn')}
                </div>
                <div className="rounded-sm bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                  {formatDateTime(visit.visit?.arrivedAt ?? visit.createdAt)}
                </div>
              </div>
              <div className="text-xs font-medium text-muted-foreground">{tEmr('history.timeline.checkInDesc')}</div>
            </div>

            {/* Step 3: Symptoms & Vitals */}
            <div className="relative">
              <StepIndicator done={!!visit.chiefComplaint} current={!visit.chiefComplaint} />
              <div className="mb-1.5 flex items-start justify-between">
                <div className="flex items-center gap-2 text-xs font-bold text-foreground">
                  <ClipboardTextIcon className="h-3.5 w-3.5 text-muted-foreground" />
                  {tEmr('history.timeline.symptoms')}
                </div>
                <div className="rounded-sm bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                  {formatDateTime(visit.createdAt)}
                </div>
              </div>
              {(visit.chiefComplaint || visit.bloodPressure) && (
                <div className="mt-2 space-y-3 rounded-xl border border-card/40 bg-card p-3 shadow-sm backdrop-blur-sm">
                  {visit.chiefComplaint && (
                    <div>
                      <div className="mb-1 text-xs font-medium text-muted-foreground opacity-80">
                        {tEmr('history.timeline.reasonForVisit')}
                      </div>
                      <div className="text-xs leading-relaxed font-bold text-foreground">{visit.chiefComplaint}</div>
                    </div>
                  )}
                  {(visit.heartRate || visit.bloodPressure || visit.temperature || visit.spO2) && (
                    <div className="mt-2 flex flex-wrap gap-x-5 gap-y-2 border-t border-border pt-2.5">
                      {visit.heartRate && (
                        <div className="flex items-center gap-1.5">
                          <PulseIcon className="h-3 w-3 text-destructive" />
                          <div className="text-xs font-bold text-muted-ink">
                            {tTerm('heartRate')}: <span className="text-foreground">{visit.heartRate} bpm</span>
                          </div>
                        </div>
                      )}
                      {visit.bloodPressure && (
                        <div className="flex items-center gap-1.5">
                          <HeartIcon className="h-3 w-3 text-destructive" />
                          <div className="text-xs font-bold text-muted-ink">
                            {tTerm('bloodPressure')}: <span className="text-foreground">{visit.bloodPressure}</span>
                          </div>
                        </div>
                      )}
                      {visit.temperature && (
                        <div className="flex items-center gap-1.5">
                          <ThermometerIcon className="h-3 w-3 text-warn" />
                          <div className="text-xs font-bold text-muted-ink">
                            {tTerm('temperature')}: <span className="text-foreground">{visit.temperature}°C</span>
                          </div>
                        </div>
                      )}
                      {visit.spO2 && (
                        <div className="flex items-center gap-1.5">
                          <DropIcon className="h-3 w-3 text-primary" />
                          <div className="text-xs font-bold text-muted-ink">
                            SpO2: <span className="text-foreground">{visit.spO2}%</span>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Step 4 & 5: Services & Labs */}
            {hasOrders && (
              <div className="relative">
                <StepIndicator
                  done={[...(visit.visitServiceOrders || []), ...(visit.labOrders || [])].every(
                    (o) => o.status === 'COMPLETED' || o.status === 'CANCELLED',
                  )}
                />
                <div className="mb-2 flex items-start justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-foreground">
                    <TestTubeIcon className="h-3.5 w-3.5 text-muted-foreground" />
                    {tEmr('history.timeline.laboratory')}
                  </div>
                </div>
                <div className="mt-2 space-y-2 rounded-xl border border-card/40 bg-card p-3 shadow-sm backdrop-blur-sm">
                  {visit.visitServiceOrders?.map((order) => (
                    <div
                      key={order.id}
                      className="group flex items-center justify-between rounded-lg border border-border bg-surface/50 p-2"
                    >
                      <div className="flex flex-1 items-center gap-2 overflow-hidden">
                        <span className="truncate text-xs font-bold text-foreground">{order.service?.name}</span>
                        {order.status === 'COMPLETED' ? (
                          <Badge
                            variant="outline"
                            className="h-4 border-done/25 bg-done-soft px-1.5 py-0 text-xs leading-3 font-bold text-done"
                          >
                            {tEmr('history.timeline.serviceDone')}
                          </Badge>
                        ) : (
                          <Badge
                            variant="outline"
                            className="h-4 border-warn/25 bg-warn-soft px-1.5 py-0 text-xs leading-3 font-bold text-warn"
                          >
                            {tEmr('history.timeline.servicePending')}
                          </Badge>
                        )}
                      </div>
                      {order.status === 'COMPLETED' && (order.resultText || order.resultFileUrl) && (
                        <div className="ml-3 flex max-w-[40%] items-center gap-1.5 truncate text-xs font-medium text-muted-foreground">
                          <span className="truncate">{resultSummary(order.resultText)}</span>
                          {order.resultFileUrl && <ImageIcon className="h-3 w-3 text-primary" />}
                        </div>
                      )}
                    </div>
                  ))}

                  {visit.labOrders?.map((order) => (
                    <div
                      key={order.id}
                      className="group flex items-center justify-between rounded-lg border border-border bg-surface/50 p-2"
                    >
                      <div className="flex flex-1 items-center gap-2 overflow-hidden">
                        <span className="truncate text-xs font-bold text-foreground">{testName(order)}</span>
                        {order.status === 'COMPLETED' ? (
                          <Badge
                            variant="outline"
                            className="h-4 border-done/25 bg-done-soft px-1.5 py-0 text-xs leading-3 font-bold text-done"
                          >
                            {tEmr('history.timeline.serviceDone')}
                          </Badge>
                        ) : (
                          <Badge
                            variant="outline"
                            className="h-4 border-warn/25 bg-warn-soft px-1.5 py-0 text-xs leading-3 font-bold text-warn"
                          >
                            {tEmr('history.timeline.servicePending')}
                          </Badge>
                        )}
                      </div>
                      {order.status === 'COMPLETED' && (order.result?.resultText || order.result?.resultFileUrl) && (
                        <div className="ml-3 flex max-w-[40%] items-center gap-1.5 truncate text-xs font-medium text-muted-foreground">
                          <span className="truncate">{resultSummary(order.result?.resultText)}</span>
                          {order.result?.resultFileUrl && <ImageIcon className="h-3 w-3 text-primary" />}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Step 6: Diagnosis */}
            <div className="relative">
              <StepIndicator done={!!visit.diagnosisName} />
              <div className="mb-2 flex items-start justify-between">
                <div className="flex items-center gap-2 text-xs font-bold text-foreground">
                  <StethoscopeIcon className="h-3.5 w-3.5 text-muted-foreground" />
                  {tEmr('history.timeline.diagnosis')}
                </div>
              </div>
              {visit.diagnosisName ? (
                <div className="mt-2 space-y-2 rounded-xl border border-card/40 bg-card p-3 shadow-sm backdrop-blur-sm">
                  <div className="mb-1.5 flex flex-wrap items-center gap-2">
                    <span className="rounded bg-muted px-1.5 py-0.5 text-xs font-medium text-muted-foreground">
                      ICD-10
                    </span>
                    {visit.diagnosisCode && (
                      <Badge
                        variant="secondary"
                        className="h-5 rounded-md border-none bg-soft px-2 text-xs leading-5 font-bold text-primary"
                      >
                        {visit.diagnosisCode}
                      </Badge>
                    )}
                    <span className="text-xs font-medium text-foreground">{visit.diagnosisName}</span>
                  </div>
                  {visit.treatmentPlan && (
                    <div className="mt-2 border-t border-border pt-2 text-xs leading-relaxed font-bold text-muted-ink italic">
                      <span className="mr-1.5 text-xs font-medium text-muted-foreground not-italic opacity-60">
                        {tTerm('plan')}:
                      </span>
                      {visit.treatmentPlan}
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-xs font-medium text-muted-foreground italic">
                  {tEmr('history.timeline.noDiagnosis')}
                </div>
              )}
            </div>

            {/* Step 7: Prescription */}
            <div className="relative">
              <StepIndicator done={!!(visit.prescription?.items && visit.prescription.items.length > 0)} />
              <div className="mb-2 flex items-start justify-between">
                <div className="flex items-center gap-2 text-xs font-bold text-foreground">
                  <PillIcon className="h-3.5 w-3.5 text-muted-foreground" />
                  {tEmr('history.timeline.prescription')}
                </div>
              </div>
              {visit.prescription?.items && visit.prescription.items.length > 0 ? (
                <div className="mt-2 space-y-2 rounded-xl border border-card/40 bg-card p-3 shadow-sm backdrop-blur-sm">
                  {visit.prescription.items.map((item, idx) => (
                    <div
                      key={idx}
                      className="group/med mb-2 flex items-start justify-between border-b border-border pb-2 last:mb-0 last:border-0 last:pb-0"
                    >
                      <div className="flex gap-2.5">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-xs font-bold text-muted-foreground">
                          {idx + 1}
                        </div>
                        <div>
                          <div className="text-xs font-bold text-foreground transition-colors group-hover/med:text-primary">
                            {item.medicineName}
                          </div>
                          <div className="mt-0.5 flex items-center gap-1.5 text-xs font-bold text-muted-foreground">
                            {medicineUse(item)}
                            {item.durationDays && (
                              <>
                                <span className="mx-0.5 h-1 w-1 rounded-full bg-fill-strong" />
                                <span className="text-primary">
                                  {tEmr('history.timeline.days', { count: item.durationDays })}
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="rounded-lg border border-done/25 bg-done-soft px-2 py-0.5 text-xs font-bold text-done">
                        {item.quantity} {item.unit}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-xs font-medium text-muted-foreground italic">
                  {tEmr('history.timeline.noPrescription')}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
