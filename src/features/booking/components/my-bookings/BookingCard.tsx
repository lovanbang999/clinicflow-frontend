'use client';

import { Booking, BookingStatus } from '@/types';
import { useTranslations } from 'next-intl';
import { isToday, isValid } from 'date-fns';
import {
  CalendarBlankIcon,
  ClockIcon,
  ArrowCounterClockwiseIcon,
  DownloadSimpleIcon,
} from '@phosphor-icons/react';
import { BookingStatusBadge } from './BookingStatusBadge';
import { useDoctorName } from '@/hooks/useDoctorName';
import { useFormat } from '@/hooks/useFormat';

interface BookingCardProps {
  booking: Booking;
  isCancelling: boolean;
  onCancel: (id: string) => void;
  onViewDetails: (id: string) => void;
}

const canCancel = (status: BookingStatus) =>
  [BookingStatus.PENDING, BookingStatus.CONFIRMED].includes(status);

const isCompleted = (status: BookingStatus) => status === BookingStatus.COMPLETED;

/* Generate a placeholder avatar with initials from doctor name */
function DoctorAvatar({ name }: { name: string }) {
  const initials = name
    .split(' ')
    .slice(-2)
    .map((w) => w[0] ?? '')
    .join('')
    .toUpperCase();

  return (
    <div className="w-10 h-10 rounded-full bg-soft text-primary flex items-center justify-center font-bold text-sm shrink-0 select-none">
      {initials}
    </div>
  );
}

export function BookingCard({ booking, isCancelling, onCancel, onViewDetails }: BookingCardProps) {
  const tIcon = useTranslations('ui.iconButtons');
  const formats = useFormat();
  const t = useTranslations('booking');

  const bookingDate = new Date(booking.bookingDate);
  const validDate = isValid(bookingDate);
  const todayDate = validDate ? isToday(bookingDate) : false;
  
  const formattedDate = !validDate
    ? (booking.bookingDate || '—')
    : todayDate
    ? t('datePicker.today')
    : formats.date(bookingDate);
  const formattedTime = booking.startTime;

  const doctorName = useDoctorName()(booking.doctor?.fullName);
  const serviceName = booking.service?.name ?? t('initialConsultation');
  const specialty   = booking.service?.name ?? t('doctor');

  const cancelable  = canCancel(booking.status);
  const done        = isCompleted(booking.status);

  // Date colour: blue for today, slate for past
  const dateTextClass = todayDate ? 'text-primary' : 'text-muted-foreground';
  const DateIcon = todayDate ? ClockIcon : CalendarBlankIcon;

  return (
    <div className="bg-card rounded-2xl border border-border shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden group">
      {/* Card Top */}
      <div className="px-4 pt-4 pb-3 space-y-2.5">
        {/* Row 1: status badge + date */}
        <div className="flex items-center justify-between gap-2">
          <BookingStatusBadge status={booking.status} />
          <span className={`flex items-center gap-1 text-xs font-medium ${dateTextClass}`}>
            <DateIcon size={13} />
            {formattedDate} · {formattedTime}
          </span>
        </div>

        {/* Row 2: service name */}
        <h3 className="text-[17px] font-bold text-foreground leading-tight">
          {/* Service name from API */}
          {serviceName}
        </h3>

        {/* Row 3: doctor */}
        <div className="flex items-center gap-2.5">
          {/* Doctor avatar initials placeholder since no avatar in API */}
          <DoctorAvatar name={doctorName} />
          <div className="min-w-0">
            <p className="text-[15px] font-bold text-foreground leading-tight">
              {/* Doctor name from API */}
              {doctorName}
            </p>
            <p className="text-xs text-muted-foreground mt-0.5 truncate font-medium">
              {/* Specialty from API */}
              {specialty}
            </p>
          </div>
          {booking.queueRecord && (
            <span className="ml-auto text-xs text-primary bg-soft border border-primary/25 px-2 py-0.5 rounded-full font-semibold whitespace-nowrap shrink-0">
              {t('queuePosition')} #{booking.queueRecord.queuePosition}
            </span>
          )}
        </div>
      </div>

      {/* Divider */}
      <div className="border-t border-border" />

      {/* Actions */}
      <div className="px-4 py-3 flex items-center gap-2">
        {done ? (
          /* Completed card: Download Report + Rebook */
          <>
            <button
              onClick={() => onViewDetails(booking.id)}
              className="flex-1 flex items-center justify-center gap-1.5 py-2.5 bg-muted hover:bg-fill-strong text-muted-ink text-sm font-semibold rounded-xl transition-colors cursor-pointer"
            >
              <DownloadSimpleIcon size={16} />
              {t('downloadReport')}
            </button>
            <button
              aria-label={tIcon('bookAgain')}
              className="px-4 py-2.5 border border-border text-muted-ink text-sm font-semibold rounded-xl hover:bg-surface transition-colors cursor-pointer whitespace-nowrap"
            >
              <ArrowCounterClockwiseIcon size={15} />
            </button>
          </>
        ) : (
          /* Active/upcoming card: View Details + Cancel */
          <>
            <button
              onClick={() => onViewDetails(booking.id)}
              className="flex-1 flex items-center justify-center gap-1.5 py-2.5 bg-primary hover:bg-primary/90 text-primary-foreground text-sm font-semibold rounded-xl transition-colors cursor-pointer"
            >
              {t('viewDetails')}
            </button>
            {cancelable && (
              <button
                onClick={() => onCancel(booking.id)}
                disabled={isCancelling}
                className="px-4 py-2.5 border border-border text-muted-ink text-sm font-semibold rounded-xl hover:bg-destructive-soft hover:text-destructive hover:border-destructive/25 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap flex items-center gap-1.5"
              >
                {isCancelling ? t('cancelling') : t('cancelBooking')}
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}
