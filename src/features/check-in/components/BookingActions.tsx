'use client';

import { useTranslations } from 'next-intl';
import { Booking, BookingStatus } from '@/types';
import { XCircleIcon } from '@phosphor-icons/react';

interface BookingActionsProps {
  booking: Booking;
  onConfirm: (booking: Booking) => void;
  onCancel: (booking: Booking) => void;
  onReschedule: (booking: Booking) => void;
  onCheckIn: (booking: Booking) => void;
}

export function BookingActions({ booking, onConfirm, onCancel, onReschedule, onCheckIn }: BookingActionsProps) {
  const t = useTranslations('receptionistCheckIn.table');

  if (booking.status === BookingStatus.PENDING) {
    return (
      <div className="flex items-center justify-center gap-2">
        <button
          onClick={(e) => { e.stopPropagation(); onConfirm(booking); }}
          className="bg-primary text-primary-foreground text-xs font-bold px-3 py-1.5 rounded-lg hover:bg-primary/90 transition-colors cursor-pointer flex items-center gap-1.5 w-20 justify-center"
        >
          {t('confirmBtn')}
        </button>
        <button
          onClick={(e) => { e.stopPropagation(); onReschedule(booking); }}
          className="border border-warn/25 text-warn text-xs font-bold px-3 py-1.5 rounded-lg hover:bg-warn-soft transition-colors cursor-pointer w-20 justify-center flex items-center"
        >
          {t('rescheduleBtn')}
        </button>
        <button
          onClick={(e) => { e.stopPropagation(); onCancel(booking); }}
          className="border border-destructive/25 text-destructive text-xs font-bold px-3 py-1.5 rounded-lg hover:bg-destructive-soft transition-colors cursor-pointer w-20 justify-center flex items-center"
        >
          {t('cancelBtn')}
        </button>
      </div>
    );
  }

  if (booking.status === BookingStatus.CONFIRMED) {
    return (
      <div className="flex items-center justify-center gap-2">
        <button
          onClick={(e) => { e.stopPropagation(); onCheckIn(booking); }}
          className="bg-done text-card text-xs font-bold px-3 py-1.5 rounded-lg hover:bg-done/90 transition-colors cursor-pointer w-20 justify-center flex items-center"
        >
          {t('checkInBtn')}
        </button>
        <button
          onClick={(e) => { e.stopPropagation(); onReschedule(booking); }}
          className="border border-warn/25 text-warn text-xs font-bold px-3 py-1.5 rounded-lg hover:bg-warn-soft transition-colors cursor-pointer w-20 justify-center flex items-center"
        >
          {t('rescheduleBtn')}
        </button>
        <button
          onClick={(e) => { e.stopPropagation(); onCancel(booking); }}
          className="border border-destructive/25 text-destructive text-xs font-bold px-3 py-1.5 rounded-lg hover:bg-destructive-soft transition-colors cursor-pointer w-20 justify-center flex items-center"
        >
          {t('cancelBtn')}
        </button>
      </div>
    );
  }

  if (booking.status === BookingStatus.COMPLETED || booking.status === BookingStatus.CHECKED_IN) {
    return (
      <span className="text-xs text-muted-foreground font-medium px-3">{t('noActions')}</span>
    );
  }

  // CANCELLED / other
  return (
    <span className="text-muted-foreground text-sm font-medium flex justify-center">
      <XCircleIcon size={18} />
    </span>
  );
}
