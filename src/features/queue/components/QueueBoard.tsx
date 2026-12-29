'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import {
  UsersIcon,
  ClockIcon,
  ArrowRightIcon,
  TimerIcon,
  ProhibitIcon,
  CheckIcon,
  PrinterIcon
} from '@phosphor-icons/react';
import { QueueRecord } from '@/features/queue/api/queue';
import { PrintableWalkinTicket } from '@/features/walkin-booking/components/PrintableWalkinTicket';
import { useTicketPrint, TicketData } from '@/features/billing/hooks/useTicketPrint';
import { PrintableTicket } from '@/components/shared/PrintableTicket';
import { InvoiceStatus } from '@/features/billing/api/billing';
import { MoneyIcon } from '@phosphor-icons/react';
import { useQueue } from '@/features/queue/hooks/useQueue';
import { BookingStatus } from '@/types';
import { usePermissions } from '@/lib/auth/usePermissions';
import { ConnectionNotice } from '@/components/ui/connection-notice';

interface QueueBoardProps {
  doctorId?: string;
  doctorName?: string;
  isDoctorView?: boolean;
}

export function QueueBoard({ doctorId, doctorName, isDoctorView = false }: QueueBoardProps) {
  const tTerm = useTranslations('ui.terms');
  const t = useTranslations('receptionistQueue.board');
  const allowed = usePermissions();
  const canMarkNoShow = allowed('queue.manage', 'visit.examine');

  const {
    queueItems,
    stats,
    isLoading,
    isConnected,
    isLost,
    fetchQueueData,
    callPatient,
    markNoShow
  } = useQueue(doctorId);

  const {
    activeTicket,
    printTicket,
  } = useTicketPrint();

  // Legacy printing state for walk-in tickets (pre-refactor compat)
  const [printingItem, setPrintingItem] = useState<QueueRecord | null>(null);

  useEffect(() => {
    if (printingItem) {
      const timer = setTimeout(() => {
        window.print();
        setPrintingItem(null);
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [printingItem]);

  const handleCallPatient = async (bookingId: string) => {
    await callPatient(bookingId);
  };

  const handleMarkNoShow = async (bookingId: string) => {
    if (!window.confirm(t('markNoShow') + '?')) return;
    await markNoShow(bookingId);
  };

  const handleCompleteVisit = async () => {
    // Note: completion is now typically handled via the EMR form in the doctor workspace.
    // If called from here (e.g. receptionist view), we might want different behavior,
    // but we're removing the doctor-specific redirection to the consultation page.
  };

  const getStatusConfig = (status: BookingStatus) => {
    switch (status) {
      case BookingStatus.CHECKED_IN:
        return { color: 'bg-soft text-primary font-bold border-primary/25', text: t('status.waiting') };
      case BookingStatus.IN_PROGRESS:
        return { color: 'bg-done-soft text-done font-bold border-done/25 animate-pulse', text: t('status.examining') };
      case BookingStatus.COMPLETED:
        return { color: 'bg-muted text-muted-foreground font-medium border-border', text: t('status.completed') };
      case BookingStatus.NO_SHOW:
        return { color: 'bg-destructive-soft text-destructive font-bold border-destructive/25', text: t('status.noShow') };
      default:
        // Try translating via status key if defined
        return { color: 'bg-surface text-muted-foreground', text: status };
    }
  };

  if (!doctorId) {
    return (
      <div className="flex flex-col items-center justify-center h-64 bg-surface/50 rounded-3xl border border-dashed border-input p-8 text-center mt-4">
        <div className="w-16 h-16 rounded-2xl bg-card shadow-sm flex items-center justify-center mb-4">
          <UsersIcon size={32} className="text-muted-foreground" />
        </div>
        <p className="text-muted-ink font-medium">{t('selectDoctor')}</p>
        <p className="text-muted-foreground text-sm mt-1">{t('selectDoctorDesc')}</p>
      </div>
    );
  }

  const inProgressItems = Array.isArray(queueItems) ? queueItems.filter(item => item.booking.status === BookingStatus.IN_PROGRESS) : [];
  const waitingItems = Array.isArray(queueItems) ? queueItems.filter(item => item.booking.status !== BookingStatus.IN_PROGRESS && item.booking.status !== BookingStatus.COMPLETED) : [];

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-card p-5 rounded-2xl border border-border shadow-sm col-span-2 flex flex-col justify-center relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-5">
            <UsersIcon size={80} weight="fill" />
          </div>
          <div className="relative z-10 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-soft flex items-center justify-center text-primary shrink-0">
              <UsersIcon size={24} weight="fill" />
            </div>
            <div>
              <p className="text-sm font-semibold text-muted-foreground">{t('stats.totalInQueue')}</p>
              <div className="flex items-baseline gap-2">
                <p className="text-3xl font-bold text-foreground">{stats?.totalQueued || 0}</p>
                <span className="text-sm text-muted-foreground font-medium mt-1 pr-2">{t('patientsUnit')}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-card p-5 rounded-2xl border border-border shadow-sm col-span-2 flex items-center gap-4 relative overflow-hidden">
          <div className="w-12 h-12 rounded-xl bg-warn-soft flex items-center justify-center text-warn shrink-0">
            <ClockIcon size={24} weight="fill" />
          </div>
          <div>
            <p className="text-sm font-semibold text-muted-foreground">{t('stats.avgWaitTime')}</p>
            <div className="flex items-baseline gap-2">
              <p className="text-3xl font-bold text-foreground">{stats?.averageWaitTimeMinutes || 0}</p>
              <span className="text-sm text-muted-foreground font-medium mt-1 pr-2">{t('timeUnit.minutes')}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Operational Dashboard Split */}
      <ConnectionNotice isLost={isLost} onReload={() => void fetchQueueData()} />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* LEFT COLUMN: Currently Serving (Dominant Card) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-foreground flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-done animate-pulse ring-4 ring-done/25" />
              {doctorName ? `${t('inExamLabel')} - ${doctorName}` : t('inExamLabel')}
            </h3>
            {isConnected && (
              <span className="rounded-md bg-done-soft px-2 py-0.5 text-xs font-medium text-done">{t('live')}</span>
            )}
          </div>

          {isLoading ? (
            <div className="bg-surface h-40 rounded-2xl border-2 border-border animate-pulse" />
          ) : inProgressItems.length > 0 ? (
            <div className="space-y-3">
              {inProgressItems.map(item => (
                <div key={item.id} className="bg-done-soft p-5 rounded-2xl border-2 border-done/25 shadow-sm relative overflow-hidden group">
                  <div className="absolute -right-6 -top-6 text-done transition-transform duration-500">
                    <UsersIcon size={120} weight="fill" />
                  </div>
                  <div className="relative z-10">
                    <div className="flex items-center justify-between mb-3">
                      <span className="inline-flex w-10 h-10 items-center justify-center rounded-xl text-lg font-bold bg-done text-card shadow-lg">
                        {item.queuePosition}
                      </span>
                      <span className="text-xs font-medium text-done bg-done-soft px-2 py-1 rounded-md">
                        {t('inRoom')}
                      </span>
                    </div>
                    <p className="font-bold text-lg text-foreground truncate">
                      {item.booking.patientProfile?.fullName || '—'}
                    </p>
                    <p className="text-sm font-medium text-done mt-1 flex items-center gap-1.5">
                      <CheckIcon size={16} />
                      Code: {item.booking.bookingCode}
                    </p>

                    {isDoctorView && (
                      <div className="mt-5">
                        <button
                          onClick={() => handleCompleteVisit()}
                          className="w-full bg-done hover:bg-done/90 text-card px-4 py-2.5 rounded-xl text-sm font-bold transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
                        >
                          {t('completeVisit')}
                          <CheckIcon size={16} />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-card p-6 rounded-2xl border border-border shadow-sm text-center flex flex-col items-center justify-center min-h-[160px]">
              <div className="w-12 h-12 rounded-full bg-surface flex items-center justify-center mb-3">
                <CheckIcon size={24} className="text-muted-foreground" />
              </div>
              <p className="font-medium text-muted-foreground">{t('emptyClinic')}</p>
              <p className="text-xs text-muted-foreground mt-1">{t('waitingForNext')}</p>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: Waiting List Table */}
        <div className="lg:col-span-8 flex flex-col h-full">
          <h3 className="font-bold text-foreground mb-4 pb-1 border-b border-transparent">{t('waitingList')} ({waitingItems.length})</h3>

          <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden flex-1 flex flex-col">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="text-xs font-medium text-muted-foreground bg-surface/80 border-b border-border">
                    <th className="px-5 py-3 w-16 text-center">{tTerm('number')}</th>
                    <th className="px-5 py-3">{t('table.patient')}</th>
                    <th className="px-5 py-3">{t('table.status')}</th>
                    <th className="px-5 py-3">{t('table.waitTime')}</th>
                    <th className="px-5 py-3">{t('table.payment')}</th>
                    <th className="px-5 py-3 text-right">{t('table.actions')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {isLoading ? (
                    <tr>
                      <td colSpan={5} className="px-5 py-10 text-center text-muted-foreground">
                        <div className="flex items-center justify-center gap-2 text-sm font-medium">
                          <span className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                          {t('loadingList')}
                        </div>
                      </td>
                    </tr>
                  ) : waitingItems.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-5 py-12 text-center text-muted-foreground">
                        <p className="text-sm font-medium">{t('noData')}</p>
                      </td>
                    </tr>
                  ) : (
                    waitingItems.map((item) => {
                      const statusConfig = getStatusConfig(item.booking.status);
                      return (
                        <tr key={item.id} className="hover:bg-surface/50 transition-colors group">
                          <td className="px-5 py-4 text-center">
                            <span className={`inline-flex w-8 h-8 items-center justify-center rounded-lg text-sm font-bold bg-muted text-muted-ink group-hover:bg-fill-strong transition-colors`}>
                              {item.queuePosition}
                            </span>
                          </td>
                          <td className="px-5 py-4">
                            <div>
                              <p className="font-bold text-foreground text-sm group-hover:text-primary transition-colors">{item.booking.patientProfile?.fullName || '—'}</p>
                              <p className="text-xs text-muted-foreground font-medium mt-0.5">{item.booking.bookingCode}</p>
                            </div>
                          </td>
                          <td className="px-5 py-4">
                            <span className={`inline-flex px-2.5 py-1 rounded-md text-xs uppercase tracking-wide border font-bold ${statusConfig.color}`}>
                              {statusConfig.text}
                            </span>
                          </td>
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-1.5 text-muted-foreground font-medium">
                              <TimerIcon size={16} />
                              <span className="text-xs">{t('estimatedTime', { time: item.estimatedWaitMinutes })}</span>
                            </div>
                          </td>
                          <td className="px-5 py-4">
                            {(() => {
                              const booking = item.booking;
                              const invoices = booking.invoices || [];
                              const hasUnpaid = invoices.some(
                                (inv) => inv.status !== InvoiceStatus.PAID && inv.status !== InvoiceStatus.CANCELLED
                              );

                              if (hasUnpaid) {
                                return (
                                  <div className="flex items-center gap-1 text-warn bg-warn-soft px-2 py-0.5 rounded border border-warn/25 w-fit">
                                    <MoneyIcon size={14} />
                                    <span className="text-xs font-medium">{t('table.pendingPayment')}</span>
                                  </div>
                                );
                              }

                              if (invoices.length > 0) {
                                return (
                                  <div className="flex items-center gap-1 text-done bg-done-soft px-2 py-0.5 rounded border border-done/25 w-fit">
                                    <CheckIcon size={14} />
                                    <span className="text-xs font-medium">{t('table.paid')}</span>
                                  </div>
                                );
                              }

                              return <span className="text-xs text-muted-foreground italic">—</span>;
                            })()}
                          </td>
                          <td className="px-5 py-4 text-right">
                            <div className="flex items-center gap-2 justify-end">
                              {isDoctorView && item.booking.status === BookingStatus.CHECKED_IN && (
                                <button
                                  onClick={() => handleCallPatient(item.booking.id)}
                                  className="bg-primary hover:bg-primary/90 text-primary-foreground px-3 py-1.5 rounded-lg text-xs font-bold transition-all shadow-sm flex items-center gap-1.5 cursor-pointer"
                                >
                                  {t('callPatient')}
                                  <ArrowRightIcon size={14} />
                                </button>
                              )}

                              {canMarkNoShow && item.booking.status === BookingStatus.CHECKED_IN && (
                                <button
                                  onClick={() => handleMarkNoShow(item.booking.id)}
                                  className="text-muted-foreground hover:text-destructive hover:bg-destructive-soft p-1.5 rounded-md transition-colors cursor-pointer"
                                  title={t('markNoShow')}
                                >
                                  <ProhibitIcon size={18} />
                                </button>
                              )}

                              <button
                                onClick={() => {
                                  const booking = item.booking;
                                  const data: TicketData = {
                                    patientName: booking.patientProfile?.fullName || '—',
                                    patientCode: booking.patientProfile?.patientCode || '—',
                                    doctorName: doctorName,
                                    items: [{
                                      serviceName: booking.service?.name || t('consultationService'),
                                      roomName: booking.room?.name || doctorName || t('clinicRoom'),
                                      queueNumber: item.queuePosition,
                                      type: 'CONSULTATION',
                                    }],
                                    date: new Date(),
                                  };
                                  printTicket(data);
                                }}
                                className="text-muted-foreground hover:text-primary hover:bg-soft p-1.5 rounded-md transition-colors cursor-pointer"
                                title={t('printTicket')}
                              >
                                <PrinterIcon size={18} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Printable Area - Hidden on screen */}
      <PrintableTicket ticket={activeTicket} />

      {/* Legacy Printable Area */}
      {printingItem && (
        <PrintableWalkinTicket
          booking={printingItem.booking}
          queue={{ queuePosition: printingItem.queuePosition }}
        />
      )}
    </div>
  );
}
