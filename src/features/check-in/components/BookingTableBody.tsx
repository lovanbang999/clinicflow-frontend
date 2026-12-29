'use client';

import { useTranslations } from 'next-intl';
import { Booking } from '@/types';
import { StatusBadge } from './StatusBadge';
import { BookingActions } from './BookingActions';
import { CalendarBlankIcon } from '@phosphor-icons/react';
import { useFormat } from '@/hooks/useFormat';
import { useDoctorName } from '@/hooks/useDoctorName';

interface BookingRowProps {
  booking: Booking;
  onConfirm: (booking: Booking) => void;
  onCancel: (booking: Booking) => void;
  onReschedule: (booking: Booking) => void;
  onCheckIn: (booking: Booking) => void;
}

export function BookingRow({ booking, onConfirm, onCancel, onReschedule, onCheckIn }: BookingRowProps) {
  // Generate avatar initials from full name
  const doctorName = useDoctorName();
  const formats = useFormat();
  const initials = (booking.patientProfile?.fullName ?? '??')
    .split(' ')
    .slice(-2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

  return (
    <tr className="hover:bg-surface/50 transition-colors">
      {/* Booking ID */}
      <td className="px-6 py-4 whitespace-nowrap">
        <p className="text-sm font-semibold text-foreground">
          #{booking.bookingCode ?? booking.id.slice(0, 6).toUpperCase()}
        </p>
      </td>

      {/* Patient */}
      <td className="px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-soft text-primary flex items-center justify-center font-medium text-xs shrink-0">
            {initials}
          </div>
          <div className="flex flex-col">
            <p className="text-sm font-semibold text-foreground">{booking.patientProfile?.fullName}</p>
            <p className="text-xs text-muted-foreground">{booking.patientProfile?.patientCode}</p>
          </div>
        </div>
      </td>

      {/* Doctor */}
      <td className="px-6 py-4">
        <div className="flex flex-col">
          <p className="text-sm font-medium text-muted-ink">{doctorName(booking.doctor?.fullName)}</p>
          <p className="text-xs text-muted-foreground">{booking.service?.name}</p>
        </div>
      </td>

      {/* Service */}
      <td className="px-6 py-4">
        <p className="text-sm text-muted-ink">{booking.service?.name}</p>
      </td>

      {/* Time */}
      <td className="px-6 py-4 whitespace-nowrap">
        <p className="text-sm font-semibold text-foreground">{booking.startTime}</p>
        <p className="text-xs text-muted-foreground">
          {formats.date(booking.bookingDate)}
        </p>
      </td>

      {/* Status */}
      <td className="px-6 py-4">
        <StatusBadge status={booking.status} />
      </td>

      {/* Actions */}
      <td className="px-6 py-4 text-right whitespace-nowrap">
        <BookingActions
          booking={booking}
          onConfirm={onConfirm}
          onCancel={onCancel}
          onReschedule={onReschedule}
          onCheckIn={onCheckIn}
        />
      </td>
    </tr>
  );
}

interface BookingTableBodyProps {
  bookings: Booking[];
  onConfirm: (booking: Booking) => void;
  onCancel: (booking: Booking) => void;
  onReschedule: (booking: Booking) => void;
  onCheckIn: (booking: Booking) => void;
}

export function BookingTableBody({ bookings, onConfirm, onCancel, onReschedule, onCheckIn }: BookingTableBodyProps) {
  const t = useTranslations('receptionistCheckIn.table');

  if (!bookings || bookings.length === 0) {
    return (
      <tr>
        <td colSpan={7} className="px-6 py-16 text-center text-muted-foreground">
          <div className="flex flex-col items-center justify-center gap-2">
            <CalendarBlankIcon size={32} className="text-muted-foreground" />
            <p>{t('noData')}</p>
          </div>
        </td>
      </tr>
    );
  }

  return (
    <>
      {bookings.map((booking) => (
        <BookingRow
          key={booking.id}
          booking={booking}
          onConfirm={onConfirm}
          onCancel={onCancel}
          onReschedule={onReschedule}
          onCheckIn={onCheckIn}
        />
      ))}
    </>
  );
}
