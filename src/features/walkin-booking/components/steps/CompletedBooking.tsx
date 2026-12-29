'use client';

import { useDoctorName } from '@/hooks/useDoctorName';
import { useTranslations } from 'next-intl';
import {
  CheckCircleIcon,
  PrinterIcon,
  QueueIcon,
  ClockIcon,
  UserIcon,
  PlusIcon,
  MapPinIcon,
  CreditCardIcon,
  TestTubeIcon,
} from '@phosphor-icons/react';
import { useWalkinBooking } from '../WalkinBookingContext';
import { PrintableWalkinTicket } from '../PrintableWalkinTicket';
import { useRouter } from '@/i18n/navigation';
import { useFormat } from '@/hooks/useFormat';

export function CompletedBooking() {
  const formats = useFormat();
  const t = useTranslations('receptionistWalkinBooking.success');
  const doctorName = useDoctorName();
  const router = useRouter();
  const {
    selectedPatient, selectedDoctor, completedBooking, completedQueue,
    handleReset, bookingMode, selectedServices, dutyDoctor,
  } = useWalkinBooking();

  const isModeB = bookingMode === 'DIRECT_SERVICE';

  const isPending = completedBooking?.status === 'PENDING';

  return (
    <div className="max-w-lg mx-auto mt-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Success Header */}
      <div className="text-center mb-6">
        <div className={`w-16 h-16 ${isPending ? 'bg-soft border-primary/25' : 'bg-done-soft border-done/25'} border-2 rounded-full flex items-center justify-center mx-auto mb-4`}>
          <CheckCircleIcon size={36} weight="fill" className={isPending ? 'text-primary' : 'text-done'} />
        </div>
        <h2 className="text-2xl font-bold text-foreground">
          {isPending ? t('pendingTitle') : t('title')}
        </h2>
        <p className="text-muted-foreground mt-1 text-sm">
          {isPending ? t('pendingMessage') : t('message')}
        </p>
      </div>

      {/* Queue Ticket Card */}
      <div className="bg-card rounded-2xl border border-border shadow-xl overflow-hidden mb-5">
        {/* Ticket Header */}
        <div className={`${isPending ? 'bg-foreground' : 'bg-primary'} px-6 py-5 text-card transition-colors duration-500`}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-primary-foreground mb-1">{t('clinicName')}</p>
              <p className="text-sm text-primary-foreground">{t('receiptTitle')}</p>
            </div>
            {completedQueue && !isPending && (
              <div className="text-right">
                <p className="text-xs text-primary-foreground mb-1">{t('queueNumber')}</p>
                <div className="flex items-center justify-end gap-2">
                  <QueueIcon size={20} weight="fill" className="text-primary-foreground" />
                  <span className="text-4xl font-bold">{completedQueue.queuePosition}</span>
                </div>
              </div>
            )}
            {isPending && (
              <div className="text-right">
                <p className="text-xs text-muted-foreground mb-1">{t('statusLabel')}</p>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-warn-soft text-warn">
                  {t('pendingStatus')}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Ticket Dashed Divider */}
        <div className="relative px-6 py-0">
          <div className="absolute -left-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-surface" />
          <div className="absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-surface" />
          <div className="border-t-2 border-dashed border-border py-0" />
        </div>

        {/* Ticket Body */}
        <div className="px-6 py-5 space-y-4">
          {/* Patient */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-muted flex items-center justify-center shrink-0">
              <UserIcon size={18} className="text-muted-foreground" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-muted-foreground">{t('patientLabel')}</p>
              <p className="font-bold text-foreground truncate">{selectedPatient?.fullName ?? '—'}</p>
            </div>
          </div>

          {/* Doctor OR Services depending on mode */}
          {isModeB ? (
            /* Mode B: show services list */
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-soft flex items-center justify-center shrink-0">
                <TestTubeIcon size={18} className="text-primary" weight="fill" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-muted-foreground">{t('doctorAndServices')}</p>
                <p className="font-bold text-foreground truncate">{doctorName(dutyDoctor?.fullName) || '-'}</p>
                <div className="mt-1 space-y-0.5">
                  {selectedServices.slice(0, 3).map(s => (
                    <p key={s.id} className="text-xs text-muted-foreground truncate">· {s.name}</p>
                  ))}
                  {selectedServices.length > 3 && (
                    <p className="text-xs text-muted-foreground">{t('moreServices', { count: selectedServices.length - 3 })}</p>
                  )}
                </div>
              </div>
            </div>
          ) : (
            /* Mode A: show consultation doctor */
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-muted flex items-center justify-center shrink-0">
                <UserIcon size={18} className="text-muted-foreground" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-muted-foreground">{t('doctorLabel')}</p>
                <p className="font-bold text-foreground truncate">{doctorName(selectedDoctor?.fullName) || '-'}</p>
              </div>
            </div>
          )}

          {/* Clinic Room - Only show if not pending or if room actually assigned */}
          {completedBooking?.room && !isPending && (
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-done-soft flex items-center justify-center shrink-0">
                <MapPinIcon size={18} weight="fill" className="text-done" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-muted-foreground">{t('roomLabel')}</p>
                <p className="font-bold text-foreground truncate">{completedBooking.room.name}</p>
              </div>
            </div>
          )}

          {/* Booking Code */}
          {completedBooking?.bookingCode && (
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-soft flex items-center justify-center shrink-0">
                <span className="text-primary font-bold text-sm">#</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-muted-foreground">{t('bookingCodeLabel')}</p>
                <p className="font-mono font-bold text-foreground">{completedBooking.bookingCode}</p>
              </div>
            </div>
          )}

          {/* Wait Time - Hide for pending */}
          {completedQueue?.estimatedWaitMinutes !== undefined && !isPending && (
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-warn-soft flex items-center justify-center shrink-0">
                <ClockIcon size={18} className="text-warn" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-muted-foreground">{t('estimatedWait')}</p>
                <p className="font-bold text-foreground">~{completedQueue.estimatedWaitMinutes} {t('minutes')}</p>
              </div>
            </div>
          )}

          {/* Date */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-muted flex items-center justify-center shrink-0">
              <ClockIcon size={18} className="text-muted-foreground" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-muted-foreground">
                {isPending ? t('appointmentTimeLabel') : t('dateLabel')}
              </p>
              <p className="font-bold text-foreground">
                {isPending 
                  ? formats.date(completedBooking?.bookingDate || new Date()) + ', ' + (completedBooking?.startTime || '--:--')
                  : formats.dateTime(new Date())}
              </p>
            </div>
          </div>
        </div>

        {/* Room Info Banner - Hide for pending */}
        {!isPending && (
          <div className="bg-warn-soft border-t border-warn/25 px-6 py-3 flex items-center gap-2">
            <QueueIcon size={16} className="text-warn shrink-0" weight="fill" />
            <p className="text-xs font-semibold text-warn">{t('waitingRoomInfo')}</p>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3">
        {!isPending && !isModeB && (
          <button
            onClick={() => window.print()}
            className="flex-1 flex items-center justify-center gap-2 border-2 border-primary text-primary py-3 rounded-xl font-bold hover:bg-soft transition-all cursor-pointer"
          >
            <PrinterIcon size={18} />
            {t('printBtn')}
          </button>
        )}
        {/* Mode B: Go to Billing */}
        {isModeB && completedBooking && (
          <button
            onClick={() => router.push(`/receptionist/billing?bookingId=${completedBooking.id}`)}
            className="flex-1 flex items-center justify-center gap-2 bg-primary text-primary-foreground py-3 rounded-xl font-bold hover:bg-primary/90 transition-all shadow-lg cursor-pointer"
          >
            <CreditCardIcon size={18} />
            {t('goToBillingBtn')}
          </button>
        )}
        <button
          onClick={handleReset}
          className="flex-1 flex items-center justify-center gap-2 bg-primary text-primary-foreground py-3 rounded-xl font-bold hover:bg-primary/90 transition-all shadow-lg cursor-pointer"
        >
          <PlusIcon size={18} />
          {t('newBookingBtn')}
        </button>
      </div>

      {/* Note about billing */}
      <p className="text-center text-xs text-muted-foreground mt-4 leading-relaxed">
        {isModeB ? t('directServiceNote') : isPending ? t('pendingNote') : t('billingNote')}
      </p>

      {/* Printable Area - Hidden on screen */}
      {completedBooking && !isModeB && (
        <PrintableWalkinTicket 
          booking={completedBooking} 
          queue={completedQueue || undefined} 
        />
      )}
    </div>
  );
}
