'use client';

import { useTranslations } from 'next-intl';
import { CheckCircleIcon, XIcon } from '@phosphor-icons/react';
import { Booking } from '@/types';
import { useFormat } from '@/hooks/useFormat';
import { useDoctorName } from '@/hooks/useDoctorName';

interface ConfirmBookingModalProps {
  isOpen: boolean;
  booking: Booking | null;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  isSubmitting: boolean;
}

export function ConfirmBookingModal({
  isOpen,
  booking,
  onClose,
  onConfirm,
  isSubmitting,
}: ConfirmBookingModalProps) {
  const doctorName = useDoctorName();
  const tIcon = useTranslations('ui.iconButtons');
  const formats = useFormat();
  const t = useTranslations('receptionistCheckIn.confirmModal');

  if (!isOpen || !booking) return null;

  const bookingCode = booking.bookingCode ?? `#${booking.id.slice(0, 6).toUpperCase()}`;
  const formattedTime = booking.startTime
    ? `${booking.startTime}, ${formats.dayMonth(booking.bookingDate)}`
    : '—';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-foreground/50 backdrop-blur-sm">
      <div className="bg-card rounded-2xl shadow-xl w-full max-w-md overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-soft flex items-center justify-center text-primary shrink-0">
              <CheckCircleIcon size={22} weight="fill" />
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

        {/* Description */}
        <div className="px-6 pb-4">
          <p className="text-sm text-muted-foreground">{t('description')}</p>
        </div>

        {/* Appointment Details Card */}
        <div className="mx-6 mb-6 border border-border rounded-xl overflow-hidden">
          <div className="px-4 py-3 bg-surface border-b border-border">
            <p className="text-xs font-medium text-muted-foreground">{t('appointmentDetails')}</p>
          </div>
          <div className="divide-y divide-border">
            <div className="flex items-center justify-between px-4 py-3">
              <span className="text-xs font-medium text-muted-foreground">{t('patientLabel')}</span>
              <span className="text-sm font-semibold text-foreground">{booking.patientProfile?.fullName ?? '—'}</span>
            </div>
            <div className="flex items-center justify-between px-4 py-3">
              <span className="text-xs font-medium text-muted-foreground">{t('bookingIdLabel')}</span>
              <span className="text-sm font-semibold text-foreground">{bookingCode}</span>
            </div>
            <div className="flex items-center justify-between px-4 py-3">
              <span className="text-xs font-medium text-muted-foreground">{t('timeLabel')}</span>
              <span className="text-sm font-semibold text-foreground">{formattedTime}</span>
            </div>
            <div className="flex items-center justify-between px-4 py-3">
              <span className="text-xs font-medium text-muted-foreground">{t('doctorLabel')}</span>
              <span className="text-sm font-semibold text-foreground">{doctorName(booking.doctor?.fullName) || '—'}</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 pb-6 flex items-center gap-3">
          <button
            onClick={onClose}
            disabled={isSubmitting}
            className="flex-1 px-5 py-2.5 rounded-xl font-semibold text-muted-ink border border-border hover:bg-surface transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {t('cancelBtn')}
          </button>
          <button
            onClick={onConfirm}
            disabled={isSubmitting}
            className="flex-1 px-5 py-2.5 rounded-xl font-semibold text-primary-foreground bg-primary hover:bg-primary/90 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
          >
            {isSubmitting ? '...' : t('confirmBtn')}
          </button>
        </div>
      </div>
    </div>
  );
}
