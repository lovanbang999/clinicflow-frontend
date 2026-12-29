'use client';

import { useDoctorName } from '@/hooks/useDoctorName';
import { use, useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/navigation';
import { isValid } from 'date-fns';
import { bookingsApi } from '@/features/booking/api/bookings';
import { Booking, BookingStatus } from '@/types';
import {
  ArrowLeftIcon,
  CalendarBlankIcon,
  ClockIcon,
  UserIcon,
  StethoscopeIcon,
  HashIcon,
  CurrencyDollarIcon,
  HourglassIcon,
  NoteIcon,
  ChatsIcon,
  XCircleIcon,
  WarningIcon,
  QueueIcon,
} from '@phosphor-icons/react';
import { useBookings } from '@/features/booking/hooks/useBookings';

// New Decomposed Components
import { DetailHero } from '@/features/booking/components/my-bookings/detail/DetailHero';
import { DetailSectionCard, DetailInfoRow } from '@/features/booking/components/my-bookings/detail/DetailSection';
import { DetailSkeleton } from '@/features/booking/components/my-bookings/detail/DetailSkeleton';
import { BookingCancelDialog } from '@/features/booking/components/my-bookings/BookingCancelDialog';
import { useFormat } from '@/hooks/useFormat';

interface BookingDetailPageProps {
  params: Promise<{ id: string }>;
}

export default function BookingDetailPage({ params }: BookingDetailPageProps) {
  const tIcon = useTranslations('ui.iconButtons');
  const formats = useFormat();
  const { id } = use(params);

  const td = useTranslations('booking.detail');
  const doctorName = useDoctorName();
  const router = useRouter();
  const { cancelBooking } = useBookings();

  const [booking, setBooking] = useState<Booking | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(false);

  // Cancel dialog state
  const [showCancelDialog, setShowCancelDialog] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        setIsLoading(true);
        const data = await bookingsApi.getById(id);
        setBooking(data);
      } catch {
        setError(true);
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, [id]);

  const handleConfirmCancel = async (reason: string) => {
    if (!booking) return;
    try {
      setIsCancelling(true);
      const success = await cancelBooking(booking.id, reason);
      if (success) {
        // Refresh booking data after cancel
        const updated = await bookingsApi.getById(booking.id);
        setBooking(updated);
      }
    } finally {
      setIsCancelling(false);
      setShowCancelDialog(false);
    }
  };

  const canCancel = booking
    ? [BookingStatus.PENDING, BookingStatus.CONFIRMED].includes(booking.status)
    : false;

  /* Loading */
  if (isLoading) return <DetailSkeleton />;

  /* Error */
  if (error || !booking) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 flex flex-col items-center text-center gap-4">
        <div className="w-14 h-14 rounded-2xl bg-destructive-soft flex items-center justify-center">
          <WarningIcon size={28} weight="fill" className="text-destructive" />
        </div>
        <p className="text-base font-semibold text-muted-ink">{td('notFound')}</p>
        <button
          onClick={() => router.back()}
          className="px-4 py-2 bg-primary text-primary-foreground text-sm font-semibold rounded-xl cursor-pointer"
        >
          {td('backToList')}
        </button>
      </div>
    );
  }

  /* Formatted values */
  const bookingDate = new Date(booking.bookingDate);
  const createdAt = new Date(booking.createdAt);

  const formattedDate = isValid(bookingDate)
    ? formats.date(bookingDate)
    : booking.bookingDate || '—';

  const formattedCreated = isValid(createdAt)
    ? formats.dateTime(createdAt)
    : '—';
    
  const timeRange = booking.startTime 
    ? `${booking.startTime} – ${booking.endTime}`
    : td('queueTitle');
  const bookingCode = booking.bookingCode ?? booking.id.slice(0, 8).toUpperCase();
  const duration = booking.service?.durationMinutes
    ? `${booking.service.durationMinutes} ${td('minutesShort')}`
    : '—';
    
  const price = booking.service?.price != null
    ? formats.money(booking.service.price)
    : '—';

  return (
    <>
      <div className="max-w-3xl mx-auto px-4 py-6 space-y-4">

        {/* Header Navigation */}
        <div className="flex items-center gap-3">
          <button
            aria-label={tIcon('back')}
            onClick={() => router.back()}
            className="w-8 h-8 rounded-xl bg-card border border-border flex items-center justify-center text-muted-foreground hover:bg-surface hover:text-foreground transition-colors cursor-pointer shadow-sm"
          >
            <ArrowLeftIcon size={17} />
          </button>
          <h1 className="text-lg font-bold text-foreground">{td('title')}</h1>
        </div>

        {/* Hero Card */}
        <DetailHero 
          doctorName={doctorName(booking.doctor?.fullName)}
          serviceName={booking.service?.name || ''}
          status={booking.status}
          queuePosition={booking.queueRecord?.queuePosition}
        />

        {/* Date & Time */}
        <DetailSectionCard title={td('date') + ' & ' + td('time')}>
          <DetailInfoRow icon={CalendarBlankIcon} label={td('date')} value={formattedDate} />
          <DetailInfoRow icon={ClockIcon} label={td('time')} value={timeRange} />
          <DetailInfoRow icon={HourglassIcon} label={td('duration')} value={duration} />
        </DetailSectionCard>

        {/* Service & Practitioner */}
        <DetailSectionCard title={td('service')}>
          <DetailInfoRow icon={StethoscopeIcon} label={td('service')} value={booking.service?.name ?? '—'} />
          <DetailInfoRow icon={UserIcon} label={td('doctor')} value={doctorName(booking.doctor?.fullName) || '-'} />
          <DetailInfoRow icon={CurrencyDollarIcon} label={td('price')} value={price} />
        </DetailSectionCard>

        {/* Booking Reference */}
        <DetailSectionCard title={td('bookingCode')}>
          <DetailInfoRow icon={HashIcon} label={td('bookingCode')} value={<span className="font-mono">{bookingCode}</span>} />
          <DetailInfoRow icon={CalendarBlankIcon} label={td('createdAt')} value={formattedCreated} />
        </DetailSectionCard>

        {/* Queue Information */}
        {booking.queueRecord && (
          <DetailSectionCard title={td('queueInfo')}>
            <DetailInfoRow
              icon={QueueIcon}
              label={td('queuePosition')}
              value={`#${booking.queueRecord.queuePosition}`}
            />
            <DetailInfoRow
              icon={HourglassIcon}
              label={td('estimatedWait')}
              value={`${booking.queueRecord.estimatedWaitMinutes} ${td('minutesShort')}`}
            />
          </DetailSectionCard>
        )}

        {/* Patient Notes */}
        <DetailSectionCard title={td('patientNotes')}>
          <DetailInfoRow 
            icon={NoteIcon} 
            label={td('patientNotes')} 
            value={<span className={!booking.patientNotes ? 'text-muted-foreground italic font-normal' : ''}>
              {booking.patientNotes ?? td('noNotes')}
            </span>}
          />
        </DetailSectionCard>

        {/* Doctor Notes */}
        {booking.doctorNotes && (
          <DetailSectionCard title={td('doctorNotes')}>
            <DetailInfoRow 
              icon={ChatsIcon} 
              label={td('doctorNotes')} 
              value={booking.doctorNotes}
              iconColor="text-primary"
              bgColor="bg-soft"
            />
          </DetailSectionCard>
        )}

        {/* Cancel Button */}
        {canCancel && (
          <button
            onClick={() => setShowCancelDialog(true)}
            className="w-full py-3 border border-destructive/25 text-destructive bg-destructive-soft hover:bg-destructive-soft text-sm font-semibold rounded-2xl transition-colors cursor-pointer flex items-center justify-center gap-2"
          >
            <XCircleIcon size={18} weight="fill" />
            {td('cancelAppointment')}
          </button>
        )}
      </div>

      {/* Confirmation Dialog */}
      <BookingCancelDialog
        isOpen={showCancelDialog}
        isSubmitting={isCancelling}
        onClose={() => setShowCancelDialog(false)}
        onConfirm={handleConfirmCancel}
      />
    </>
  );
}
