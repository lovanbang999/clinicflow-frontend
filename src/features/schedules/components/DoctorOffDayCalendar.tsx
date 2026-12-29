'use client';

import { useEffect, useState, useCallback } from 'react';
import {
  CalendarBlankIcon,
  TrashIcon,
  XIcon,
  SpinnerIcon,
} from '@phosphor-icons/react';
import {
  format,
  addMonths,
  subMonths,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  getDay,
  isSameDay,
  isBefore,
  startOfDay,
  isValid,
} from 'date-fns';
import { useTranslations } from 'next-intl';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useDoctorSchedule } from '@/features/schedules/hooks/useDoctorSchedule';
import { AffectedAppointment } from '@/features/schedules/api/schedules';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { ConfirmDeleteDialog } from './ConfirmDeleteDialog';
import { ConflictAppointmentsDialog } from './ConflictAppointmentsDialog';
import { useCalendarFormat } from '@/hooks/useFormat';

interface Props {
  doctorId: string;
}

interface PendingCreation {
  date: string;
  reason: string;
  affectedAppointments: AffectedAppointment[];
}

// DRY & Clean Code Helpers
const toDateStr = (date: Date) => format(date, 'yyyy-MM-dd');

const STATUS_CLASSES = {
  PENDING: {
    calendar: 'bg-warn-soft text-warn ring-1 ring-warn/25',
    listContainer: 'bg-warn-soft border-warn/25 ',
    listText: 'text-warn ',
    badge: 'border-warn/25 text-warn bg-warn-soft ',
  },
  APPROVED: {
    calendar: 'bg-done-soft text-done ring-1 ring-done/25 cursor-not-allowed',
    listContainer: 'bg-done-soft border-done/25 ',
    listText: 'text-done ',
    badge: 'border-done/25 text-done bg-done-soft ',
  },
  REJECTED: {
    calendar: 'bg-destructive-soft text-destructive ring-1 ring-destructive/25',
    listContainer: 'bg-destructive-soft border-destructive/25 ',
    listText: 'text-destructive ',
    badge: 'border-destructive/25 text-destructive bg-destructive-soft ',
  },
} as const;

export function DoctorOffDayCalendar({ doctorId }: Props) {
  const tIcon = useTranslations('ui.iconButtons');
  const formats = useCalendarFormat();
  const {
    offDays,
    loadingOffDays,
    savingOffDay,
    fetchOffDays,
    previewOffDay,
    requestOffDay,
    deleteOffDay,
  } = useDoctorSchedule();

  const t = useTranslations('doctorSchedule.offDays');

  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [reasonInput, setReasonInput] = useState('');

  // 2-step flow state
  const [previewing, setPreviewing] = useState(false);
  const [pendingCreation, setPendingCreation] = useState<PendingCreation | null>(null);
  const [deletingDate, setDeletingDate] = useState<string | null>(null);

  const today = startOfDay(new Date());

  useEffect(() => {
    const start = toDateStr(startOfMonth(currentMonth));
    const end = toDateStr(endOfMonth(currentMonth));
    fetchOffDays(doctorId, start, end);
  }, [doctorId, currentMonth, fetchOffDays]);

  const getOffDayForDate = useCallback(
    (date: Date) => offDays.find((od) => od.date === toDateStr(date)),
    [offDays],
  );

  const isOffDay = useCallback(
    (date: Date) => offDays.some((od) => od.date === toDateStr(date)),
    [offDays],
  );

  const formatOffDayDate = useCallback(
    (dateStr: string) => {
      const d = new Date(dateStr);
      return isValid(d) ? formats.longDate(d) : dateStr;
    },
    [formats],
  );

  const handleDayClick = useCallback(
    (date: Date) => {
      if (isBefore(date, today)) return;
      setSelectedDate((prev) => (prev && isSameDay(prev, date) ? null : date));
    },
    [today],
  );

  /**
   * Step 1: Preview — check affected appointments without creating off day.
   * If none → create immediately. If some → show confirmation modal.
   */
  const handleRegisterOffDay = useCallback(async () => {
    if (!selectedDate) return;
    const dateStr = toDateStr(selectedDate);
    const reason = reasonInput.trim() || t('defaultReason');

    setPreviewing(true);
    try {
      const preview = await previewOffDay(doctorId, dateStr);

      if (!preview || preview.affectedAppointments.length === 0) {
        // No conflicts → create immediately, no modal needed
        await requestOffDay(doctorId, dateStr, reason, false);
        setSelectedDate(null);
        setReasonInput('');
      } else {
        // Has conflicts → show confirmation modal
        setPendingCreation({ date: dateStr, reason, affectedAppointments: preview.affectedAppointments });
      }
    } catch {
      /* handled inside hook */
    } finally {
      setPreviewing(false);
    }
  }, [selectedDate, doctorId, reasonInput, t, previewOffDay, requestOffDay]);

  /**
   * Step 2: Doctor confirmed → create off day AND cancel affected appointments.
   */
  const handleConfirmWithCancel = useCallback(async () => {
    if (!pendingCreation) return;
    try {
      await requestOffDay(doctorId, pendingCreation.date, pendingCreation.reason, true);
      setPendingCreation(null);
      setSelectedDate(null);
      setReasonInput('');
    } catch {
      /* handled inside hook */
    }
  }, [pendingCreation, doctorId, requestOffDay]);

  const handleDeleteOffDay = useCallback(
    async (date: string) => {
      await deleteOffDay(doctorId, date);
    },
    [doctorId, deleteOffDay],
  );

  // Calendar grid
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });
  const leadingBlanks = (getDay(monthStart) + 6) % 7;

  const DAY_NAMES = Array.from({ length: 7 }, (_, day) => formats.weekday(new Date(2023, 0, 2 + day, 12)));

  const isBusy = previewing || savingOffDay;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3">
        <CalendarBlankIcon size={20} className="text-primary" />
        <div>
          <h2 className="text-base font-bold text-foreground">{t('title')}</h2>
          <p className="text-xs text-muted-foreground">{t('description')}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-5">
        {/* Calendar */}
        <Card className="p-4 rounded-2xl border border-border">
          {/* Month nav */}
          <div className="flex items-center justify-between mb-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setCurrentMonth((m) => subMonths(m, 1))}
              className="h-8 w-8 p-0 rounded-lg cursor-pointer hover:bg-muted"
            >
              ‹
            </Button>
            <span className="text-sm font-bold text-foreground capitalize">
              {formats.monthYear(currentMonth)}
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setCurrentMonth((m) => addMonths(m, 1))}
              className="h-8 w-8 p-0 rounded-lg cursor-pointer hover:bg-muted"
            >
              ›
            </Button>
          </div>

          {/* Day headers */}
          <div className="grid grid-cols-7 mb-1">
            {DAY_NAMES.map((d) => (
              <div key={d} className="text-center text-xs font-bold text-muted-foreground py-1">
                {d}
              </div>
            ))}
          </div>

          {/* Days grid */}
          <div className="grid grid-cols-7 gap-y-1">
            {Array.from({ length: leadingBlanks }).map((_, i) => (
              <div key={`blank-${i}`} />
            ))}
            {days.map((date) => {
              const isPast = isBefore(date, today);
              const od = getOffDayForDate(date);
              const isOff = !!od;
              const isToday = isSameDay(date, today);
              const isSelected = selectedDate ? isSameDay(date, selectedDate) : false;

              return (
                <button
                  key={date.toISOString()}
                  onClick={() => handleDayClick(date)}
                  disabled={isPast || (isOff && od.status === 'APPROVED')}
                  className={cn(
                    'relative mx-auto flex h-9 w-9 items-center justify-center rounded-full text-sm font-medium transition-all cursor-pointer',
                    isPast && 'text-muted-foreground cursor-not-allowed',
                    isOff && od.status && STATUS_CLASSES[od.status as keyof typeof STATUS_CLASSES].calendar,
                    !isPast && !isOff && !isSelected && 'hover:bg-muted text-muted-ink ',
                    isToday && !isOff && !isSelected && 'ring-2 ring-primary text-primary font-bold',
                    isSelected && !isOff && 'bg-primary text-primary-foreground ring-2 ring-primary ring-offset-1',
                  )}
                >
                  {date.getDate()}
                  {isOff && (
                    <span className={cn(
                      "absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full border border-card",
                      od.status === "PENDING" && "bg-warn",
                      od.status === "APPROVED" && "bg-done",
                      od.status === "REJECTED" && "bg-destructive",
                    )} />
                  )}
                </button>
              );
            })}
          </div>

          {/* Legend */}
          <div className="flex flex-wrap items-center gap-4 mt-4 pt-3 border-t border-border">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <span className="h-3 w-3 rounded-full bg-warn-soft border border-warn" />
              {t('legend.pending')}
            </div>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <span className="h-3 w-3 rounded-full bg-done-soft border border-done" />
              {t('legend.approved')}
            </div>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <span className="h-3 w-3 rounded-full bg-destructive-soft border border-destructive" />
              {t('legend.rejected')}
            </div>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <span className="h-3 w-3 rounded-full bg-primary" />
              {t('legend.selected')}
            </div>
          </div>
        </Card>

        {/* Side panel */}
        <div className="space-y-4">
          {/* Register form */}
          {selectedDate && !isOffDay(selectedDate) && (
            <Card className="p-4 rounded-2xl border border-primary/25 bg-soft">
              <p className="text-sm font-bold text-foreground mb-3">
                {t.rich('form.title', {
                  date: formats.date(selectedDate),
                  span: (chunks) => <span className="text-primary">{chunks}</span>,
                })}
              </p>
              <textarea
                value={reasonInput}
                onChange={(e) => setReasonInput(e.target.value)}
                placeholder={t('form.reasonPlaceholder')}
                rows={2}
                className="w-full rounded-lg border border-border bg-card text-sm px-3 py-2 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/25 resize-none"
              />
              <div className="flex gap-2 mt-3">
                <Button
                  onClick={handleRegisterOffDay}
                  disabled={isBusy}
                  size="sm"
                  className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-bold rounded-lg cursor-pointer"
                >
                  {isBusy ? (
                    <SpinnerIcon size={14} className="mr-1 animate-spin" />
                  ) : (
                    <CalendarBlankIcon size={14} className="mr-1" />
                  )}
                  {t('form.submitBtn')}
                </Button>
                <Button
                  aria-label={tIcon('close')}
                  variant="outline"
                  size="sm"
                  onClick={() => { setSelectedDate(null); setReasonInput(''); }}
                  className="px-3 text-xs rounded-lg cursor-pointer border-border"
                >
                  <XIcon size={13} />
                </Button>
              </div>
            </Card>
          )}

          {/* Off days list */}
          <Card className="p-4 rounded-2xl border border-border">
            <h3 className="text-xs font-medium text-muted-foreground mb-3">
              {t('list.title')}
            </h3>
            {loadingOffDays ? (
              <div className="space-y-2">
                {[1, 2, 3].map((i) => <Skeleton key={i} className="h-10 w-full rounded-lg" />)}
              </div>
            ) : offDays.length === 0 ? (
              <p className="text-xs text-muted-foreground text-center py-4">{t('list.empty')}</p>
            ) : (
              <div className="space-y-2 max-h-[300px] overflow-y-auto">
                {offDays.map((od) => (
                  <div
                    key={od.id}
                    className={cn(
                      'flex items-center justify-between rounded-lg border px-3 py-2',
                      od.status && STATUS_CLASSES[od.status as keyof typeof STATUS_CLASSES].listContainer,
                    )}
                  >
                    <div className="flex-1 min-w-0 pr-2">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <p className={cn(
                          'text-sm font-semibold',
                          od.status && STATUS_CLASSES[od.status as keyof typeof STATUS_CLASSES].listText,
                        )}>
                          {formatOffDayDate(od.date)}
                        </p>
                        <Badge
                          variant="outline"
                          className={cn(
                            'text-xs px-1 h-4 border font-bold capitalize rounded shrink-0',
                            od.status && STATUS_CLASSES[od.status as keyof typeof STATUS_CLASSES].badge,
                          )}
                        >
                          {od.status === 'PENDING' ? t('status.pending') : od.status === 'APPROVED' ? t('status.approved') : t('status.rejected')}
                        </Badge>
                      </div>
                      {od.reason && (
                        <p className="text-xs text-muted-foreground mt-0.5 truncate max-w-[170px]">{od.reason}</p>
                      )}
                    </div>
                    {od.status !== 'REJECTED' && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setDeletingDate(od.date)}
                        disabled={savingOffDay}
                        className="h-7 w-7 p-0 text-muted-foreground hover:text-destructive hover:bg-destructive-soft rounded-lg cursor-pointer shrink-0"
                        title={t('list.cancelBtn')}
                      >
                        <TrashIcon size={13} />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>

      {/* ── Step 2 Confirmation Modal ── */}
      <ConflictAppointmentsDialog
        pendingCreation={pendingCreation}
        onClose={() => setPendingCreation(null)}
        onConfirm={handleConfirmWithCancel}
        isSaving={savingOffDay}
      />

      {/* ── Confirm Delete Modal ── */}
      <ConfirmDeleteDialog
        deletingDate={deletingDate}
        onClose={() => setDeletingDate(null)}
        onConfirm={handleDeleteOffDay}
        isSaving={savingOffDay}
      />
    </div>
  );
}
