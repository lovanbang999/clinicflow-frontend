'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { XCircleIcon, XIcon } from '@phosphor-icons/react';
import { Booking } from '@/types';
import { useFormat } from '@/hooks/useFormat';

interface CancelBookingModalProps {
  isOpen: boolean;
  booking: Booking | null;
  onClose: () => void;
  onConfirm: (reason: string) => Promise<void>;
  isSubmitting: boolean;
}

export function CancelBookingModal({
  isOpen,
  booking,
  onClose,
  onConfirm,
  isSubmitting,
}: CancelBookingModalProps) {
  const tIcon = useTranslations('ui.iconButtons');
  const formats = useFormat();
  const t = useTranslations('receptionistCheckIn.cancelModal');
  const tPatient = useTranslations('domain.patient');
  const [selectedReason, setSelectedReason] = useState('');
  const [additionalNotes, setAdditionalNotes] = useState('');

  if (!isOpen || !booking) return null;

  const reasons: string[] = [
    t('reasons.patientRequest'),
    t('reasons.providerUnavailable'),
    t('reasons.schedulingConflict'),
    t('reasons.other'),
  ];

  const handleConfirm = async () => {
    if (!selectedReason) return;
    const fullReason = additionalNotes.trim()
      ? `${selectedReason}: ${additionalNotes.trim()}`
      : selectedReason;
    await onConfirm(fullReason);
    setSelectedReason('');
    setAdditionalNotes('');
  };

  const bookingCode = booking.bookingCode ?? `#${booking.id.slice(0, 6).toUpperCase()}`;
  const initials = (booking.patientProfile?.fullName ?? '??')
    .split(' ')
    .slice(-2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();
  const formattedTime = booking.startTime
    ? `${booking.startTime}`
    : '—';
  const formattedDate = booking.bookingDate
    ? formats.longDate(booking.bookingDate)
    : '—';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-foreground/50 backdrop-blur-sm">
      <div className="bg-card rounded-2xl shadow-xl w-full max-w-lg overflow-hidden flex flex-col">

        {/* Header */}
        <div className="flex items-center justify-between p-6 pb-5">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-destructive-soft flex items-center justify-center text-destructive shrink-0">
              <XCircleIcon size={22} weight="fill" />
            </div>
            <h3 className="text-xl font-bold text-foreground">{t('title')}</h3>
          </div>
          <button
            aria-label={tIcon('close')}
            onClick={onClose}
            className="text-muted-foreground hover:text-muted-ink transition-colors p-1.5 rounded-lg hover:bg-muted cursor-pointer"
          >
            <XIcon size={20} />
          </button>
        </div>

        {/* Appointment Details Card */}
        <div className="mx-6 mb-5 border border-border rounded-xl overflow-hidden">
          <div className="px-4 py-2.5 bg-surface border-b border-border">
            <p className="text-xs font-medium text-muted-foreground">{t('appointmentDetails')}</p>
          </div>
          <div className="flex items-center justify-between px-4 py-3">
            {/* Patient info */}
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-soft text-primary flex items-center justify-center font-bold text-sm uppercase shrink-0">
                {initials}
              </div>
              <div>
                <p className="text-sm font-bold text-foreground">{booking.patientProfile?.fullName ?? '—'}</p>
                <p className="text-xs text-muted-foreground">{tPatient('code', { code: booking.patientProfile?.patientCode ?? bookingCode })}</p>
              </div>
            </div>
            {/* Time */}
            <div className="text-right">
              <p className="text-sm font-bold text-foreground">{formattedTime}</p>
              <p className="text-xs text-muted-foreground">{formattedDate}</p>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="px-6 space-y-5 pb-2">
          {/* Reason for Cancellation */}
          <div>
            <p className="text-xs font-medium text-muted-foreground mb-3">{t('reasonLabel')}</p>
            <div className="grid grid-cols-2 gap-2">
              {reasons.map((reason) => (
                <label
                  key={reason}
                  className="flex items-center gap-2.5 px-3.5 py-2.5 border border-border rounded-xl cursor-pointer hover:border-destructive/25 hover:bg-destructive-soft transition-colors"
                >
                  <input
                    type="radio"
                    name="cancellation-reason"
                    value={reason}
                    checked={selectedReason === reason}
                    onChange={() => setSelectedReason(reason)}
                    className="accent-destructive w-4 h-4 cursor-pointer"
                  />
                  <span className="text-sm text-muted-ink font-medium">{reason}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Additional Notes */}
          <div>
            <p className="text-xs font-medium text-muted-foreground mb-2">{t('additionalNotesLabel')}</p>
            <textarea
              value={additionalNotes}
              onChange={(e) => setAdditionalNotes(e.target.value)}
              placeholder={t('additionalNotesPlaceholder')}
              rows={3}
              className="w-full p-3 border border-border rounded-xl focus:outline-none focus:border-destructive focus:ring-1 focus:ring-destructive resize-none text-sm placeholder:text-muted-foreground text-foreground transition-colors"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 pt-5 flex items-center gap-3">
          <button
            onClick={onClose}
            disabled={isSubmitting}
            className="flex-1 px-5 py-2.5 rounded-xl font-semibold text-muted-ink border border-border hover:bg-surface transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {t('cancelBtn')}
          </button>
          <button
            onClick={handleConfirm}
            disabled={!selectedReason || isSubmitting}
            className="flex-1 px-5 py-2.5 rounded-xl font-semibold text-card bg-destructive hover:bg-destructive/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shadow-sm"
          >
            {isSubmitting ? '...' : t('confirmCancelBtn')}
          </button>
        </div>

        {/* Notification hint */}
        <div className="px-6 pb-5 flex items-center justify-center gap-1.5">
          <p className="text-xs text-muted-foreground text-center">{t('notificationHint')}</p>
        </div>
      </div>
    </div>
  );
}
