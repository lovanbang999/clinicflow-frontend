'use client';

import { format } from 'date-fns';
import { useDoctorName } from '@/hooks/useDoctorName';
import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { useBookingStore } from '@/features/booking/store/bookingStore';
import { useAuthStore } from '@/lib/store/authStore';
import { useBookings } from '@/features/booking/hooks/useBookings';
import { usersApi } from '@/features/users/api/users';
import { schedulesApi } from '@/features/schedules/api/schedules';
import { CalendarBlankIcon, CheckCircleIcon, CircleNotchIcon, ClockIcon, FileTextIcon, MoneyIcon, StarIcon, StethoscopeIcon, WarningCircleIcon } from '@phosphor-icons/react';
import { toast } from 'sonner';
import { useRouter } from '@/i18n/navigation';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/utils';
import { useFormat } from '@/hooks/useFormat';

export function BookingConfirmation() {
  const tTerm = useTranslations('ui.terms');
  const formats = useFormat();
  const router = useRouter();
  const [notes, setNotes] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  const { user } = useAuthStore();
  const { createBooking, isLoading: isSubmitting } = useBookings();
  const {
    bookingType,
    selectedService,
    selectedDoctor,
    selectedDate,
    selectedTimeSlot,
    resetBooking,
  } = useBookingStore();
  const t = useTranslations('booking');
  const doctorName = useDoctorName();

  const [timeLeft, setTimeLeft] = useState(300); // 5 minutes
  const reservationAttempted = useRef(false);

  // Reserve slot on mount
  useEffect(() => {
    const profileId = user?.patientProfile?.id;
    if (!selectedDoctor || !selectedDate || !selectedTimeSlot || !profileId || reservationAttempted.current) return;

    const reserve = async () => {
      try {
        reservationAttempted.current = true;
        await schedulesApi.reserveSlot({
          doctorId: selectedDoctor.id,
          date: format(selectedDate, 'yyyy-MM-dd'),
          startTime: selectedTimeSlot,
          patientProfileId: profileId,
        });
        toast.info(t('slotReserved'));
      } catch (error: unknown) {
        void error;
        const err = error as { response?: { status: number } };
        if (err.response?.status === 409) {
          toast.error(
            t('slotLocked'),
          );
          router.push('/patient/book');
        }
      }
    };

    reserve();

    // Release on unmount
    return () => {
      if (!isSuccess && profileId) {
        schedulesApi.releaseSlot({
          doctorId: selectedDoctor.id,
          date: format(selectedDate, 'yyyy-MM-dd'),
          startTime: selectedTimeSlot,
          patientProfileId: profileId,
        }).catch(() => {});
      }
    };
  }, [selectedDoctor, selectedDate, selectedTimeSlot, user, isSuccess, t, router]);

  // Timer
  useEffect(() => {
    if (timeLeft <= 0) {
      toast.warning(
        t('reservationExpired'),
      );
      router.push('/patient/book');
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, router, t]);

  const formatTimeLeft = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleSubmit = async () => {
    if (!selectedDoctor || !selectedDate || !selectedTimeSlot) {
      toast.error(t('completeAllSteps'));
      return;
    }

    if (bookingType === 'SPECIALIST' && !selectedService) {
      toast.error(t('completeAllSteps'));
      return;
    }

    let profileId = user?.patientProfile?.id;

    if (!profileId && user) {
      try {
        const freshProfile = await usersApi.getMyProfile();
        useAuthStore.getState().setUser(freshProfile);
        profileId = freshProfile.patientProfile?.id;
      } catch (error) {
        void error;
      }
    }

    if (!profileId) {
      toast.error(t('loginToBook'));
      return;
    }

    const bookingDate = format(selectedDate, 'yyyy-MM-dd');

    const booking = await createBooking({
      patientProfileId: profileId,
      doctorId: selectedDoctor.id,
      serviceId: selectedService?.id,
      bookingDate,
      startTime: selectedTimeSlot,
      patientNotes: notes || undefined,
      source: 'ONLINE', // Explicitly set source
    });

    if (booking) {
      setIsSuccess(true);
      toast.success(t('bookingSuccess'));

      // Redirect after 2 seconds
      setTimeout(() => {
        resetBooking();
        router.push('/patient/my-bookings');
      }, 2000);
    }
  };

  if (isSuccess) {
    return (
      <div className="flex flex-col items-center justify-center py-20 bg-card rounded-2xl border-2 border-border shadow-xl max-w-2xl mx-auto text-center px-6">
        <div className="w-24 h-24 bg-done-soft rounded-full flex items-center justify-center mb-8 shadow-inner">
          <CheckCircleIcon className="w-12 h-12 text-done" />
        </div>
        <h2 className="text-3xl font-bold text-foreground mb-4 tracking-tight">{t('bookingSuccess')}</h2>
        <p className="text-muted-foreground text-lg mb-8 max-w-md">
          {t('redirectMessage')}
        </p>
        <div className="flex items-center gap-2 text-primary font-medium bg-soft px-6 py-3 rounded-full">
          <CircleNotchIcon className="w-5 h-5 animate-spin" />
          {t('redirecting')}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Reservation Timer Banner */}
      <div className="bg-warn-soft border-2 border-warn/25 rounded-2xl p-4 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-warn-soft rounded-xl flex items-center justify-center">
            <WarningCircleIcon className="w-5 h-5 text-warn" />
          </div>
          <div>
            <p className="text-sm font-bold text-warn">
              {t('reservationTimer')}
            </p>
            <p className="text-xs text-warn font-medium">
              {t('reservationNote')}
            </p>
          </div>
        </div>
        <div className="bg-card px-4 py-2 rounded-xl border border-warn/25">
          <span className="text-xl font-bold text-warn tabular-nums">
            {formatTimeLeft(timeLeft)}
          </span>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Service Info */}
        <div className="bg-card rounded-2xl md:rounded-2xl border-2 border-border p-4 sm:p-8 shadow-xl hover:border-primary/25 transition-colors">
          <div className="flex items-start gap-4 sm:gap-5">
            <div className="w-12 h-12 sm:w-14 sm:h-14 bg-lab-soft rounded-2xl flex items-center justify-center shrink-0">
              <StethoscopeIcon className="w-6 h-6 sm:w-7 sm:h-7 text-lab" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-xs sm:text-sm font-medium text-muted-foreground mb-1.5">{t('serviceInfo')}</h3>
              <p className="text-lg sm:text-xl font-bold text-foreground line-clamp-1">{selectedService?.name}</p>
              
              <div className="flex flex-wrap xs:flex-nowrap items-center gap-3 sm:gap-4 mt-5 sm:mt-6 pt-4 sm:pt-5 border-t border-border">
                <div className="space-y-1 overflow-hidden">
                  <p className="text-xs font-medium text-muted-foreground">{t('serviceSelector.duration')}</p>
                  <p className="font-bold text-muted-ink flex items-center gap-1.5 whitespace-nowrap text-sm sm:text-base">
                    <ClockIcon className="w-4 h-4 text-muted-foreground shrink-0" />
                    <span className="truncate">{selectedService?.durationMinutes} {t('serviceSelector.min')}</span>
                  </p>
                </div>
                <div className="w-px h-8 bg-muted/80 shrink-0 hidden xs:block"></div>
                <div className="space-y-1 overflow-hidden mt-2 xs:mt-0 w-full xs:w-auto">
                  <p className="text-xs font-medium text-muted-foreground">{t('serviceSelector.price')}</p>
                  <p className="font-bold text-primary flex items-center gap-1.5 whitespace-nowrap text-sm sm:text-base">
                    <MoneyIcon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{selectedService && Number(selectedService.price) > 0 ? formats.money(selectedService.price) : formats.money(0)}</span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Doctor Info */}
        <div className="bg-card rounded-2xl md:rounded-2xl border-2 border-border p-4 sm:p-8 shadow-xl hover:border-primary/25 transition-colors">
          <div className="flex items-start gap-4 sm:gap-5">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-soft flex items-center justify-center shrink-0 overflow-hidden ring-4 ring-primary/25 relative">
              {selectedDoctor?.avatar ? (
                <Image src={selectedDoctor.avatar} alt={tTerm('doctorPhoto')} fill className="object-cover" sizes="(max-width: 56px) 100vw, 56px" />
              ) : (
                <Image src={selectedDoctor?.gender === 'FEMALE' ? '/images/avatars/doctor-female.png' : '/images/avatars/doctor-male.png'} alt={tTerm('doctorPhoto')} fill className="object-cover" sizes="(max-width: 56px) 100vw, 56px" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-xs sm:text-sm font-medium text-muted-foreground mb-1.5">{t('doctorSelector.specialist') || t('doctorInfo')}</h3>
              <p className="text-lg sm:text-xl font-bold text-foreground line-clamp-1">{doctorName(selectedDoctor?.fullName)}</p>
              
              <div className="flex flex-wrap items-center gap-3 mt-4">
                <div className="flex items-center gap-1 px-2.5 py-1 bg-warn-soft text-warn rounded-lg text-xs font-bold shrink-0">
                  <StarIcon size={14} weight="fill" aria-hidden className="inline text-warn" /> {Number(selectedDoctor?.rating || 0).toFixed(1)}
                </div>
                <div className={cn(
                  "flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold border",
                  !selectedDoctor?.consultationFee || selectedDoctor.consultationFee === 0
                    ? "bg-done-soft text-done border-done/25 "
                    : "bg-soft text-primary border-primary/25 "
                )}>
                  {!selectedDoctor?.consultationFee ||
                  selectedDoctor.consultationFee === 0
                    ? t('selection.free')
                    : formats.money(selectedDoctor.consultationFee)}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Cost Breakdown */}
      <div className="bg-card rounded-2xl md:rounded-2xl border-2 border-border p-6 sm:p-8 shadow-xl">
        <h3 className="font-bold text-foreground mb-6 flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-soft flex items-center justify-center shrink-0">
            <MoneyIcon className="w-4 h-4 text-primary" />
          </div>
          <span className="text-sm sm:text-base leading-tight">{t('cost.title')}</span>
        </h3>

        <div className="space-y-4">
          {/* Consultation Fee */}
          <div className="flex items-center justify-between py-2 border-b border-dashed border-border">
            <div className="space-y-0.5">
              <p className="text-sm font-bold text-muted-ink">{t('cost.consultation')}</p>
              <p className="text-xs text-muted-foreground font-medium">{doctorName(selectedDoctor?.fullName)}</p>
            </div>
            <p className="font-bold text-foreground">
              {!selectedDoctor?.consultationFee || Number(selectedDoctor.consultationFee) === 0 
                ? formats.money(0) 
                : formats.money(selectedDoctor.consultationFee)}
            </p>
          </div>

          {/* Service Fee (if applicable) */}
          {selectedService && (
            <div className="flex items-center justify-between py-2 border-b border-dashed border-border">
              <div className="space-y-0.5">
                <p className="text-sm font-bold text-muted-ink">{t('cost.service')}</p>
                <p className="text-xs text-muted-foreground font-medium">{selectedService.name}</p>
              </div>
              <p className="font-bold text-foreground">
                {formats.money(selectedService.price)}
              </p>
            </div>
          )}

          {/* Total */}
          <div className="flex items-center justify-between pt-4">
            <p className="text-base sm:text-lg font-bold text-foreground uppercase tracking-tight">{t('cost.total')}</p>
            <div className="text-right">
              <p className="text-xl sm:text-2xl font-bold text-primary">
                {formats.money(Number(selectedDoctor?.consultationFee || 0) + Number(selectedService?.price || 0))}
              </p>
              <p className="text-xs sm:text-xs text-muted-foreground font-medium mt-1">{t('cost.payAtDesk')}</p>
            </div>
          </div>

          {/* Note */}
          <div className="mt-6 p-4 bg-surface rounded-2xl border border-border">
             <p className="text-xs sm:text-xs text-muted-foreground leading-relaxed font-medium">
               <span className="text-primary font-bold mr-1">{t('cost.note')}</span>
               {t('cost.noteText')}
             </p>
          </div>
        </div>
      </div>

      {/* Date & Time Info */}
      <div className="bg-primary rounded-2xl md:rounded-2xl p-6 sm:p-8 shadow-xl text-primary-foreground relative overflow-hidden">
        {/* Background Decoration */}
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
          <CalendarBlankIcon className="w-48 h-48 rotate-12 translate-x-12 -translate-y-12" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8 relative z-10">
          <div>
            <h3 className="text-primary-foreground text-sm font-bold uppercase tracking-widest mb-2 flex items-center gap-2">
              <CalendarBlankIcon className="w-5 h-5 text-primary-foreground" />
              {t('appointmentDate')}
            </h3>
            <p className="text-xl sm:text-2xl font-bold">{selectedDate && formats.date(selectedDate)}</p>
          </div>
          <div className="sm:border-l sm:border-primary sm:pl-8 pt-5 border-t border-primary sm:pt-0 sm:border-t-0">
            <h3 className="text-primary-foreground text-sm font-bold uppercase tracking-widest mb-2 flex items-center gap-2">
              <ClockIcon className="w-5 h-5 text-primary-foreground" />
              {t('appointmentTime')}
            </h3>
            <p className="text-xl sm:text-2xl font-bold">{selectedTimeSlot}</p>
          </div>
        </div>
      </div>

      {/* Patient Notes */}
      <div className="bg-card rounded-2xl md:rounded-2xl border-2 border-border p-5 sm:p-8 shadow-xl">
        <h3 className="font-bold text-foreground mb-4 flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-done-soft flex items-center justify-center shrink-0">
            <FileTextIcon className="w-4 h-4 text-done" />
          </div>
          <span className="text-sm sm:text-base leading-tight">{t('patientNotes')}</span>
        </h3>
        <div className="relative">
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={t('notesPlaceholder')}
            className="w-full px-5 py-4 sm:px-6 sm:py-5 bg-surface border-2 border-border rounded-[16px] sm:rounded-2xl focus:outline-none focus:ring-4 focus:ring-primary/25 focus:border-primary focus:bg-card transition-all resize-none text-sm sm:text-base text-muted-ink font-medium placeholder:text-muted-foreground placeholder:font-normal"
            rows={4}
            maxLength={500}
          />
          <span className="absolute bottom-3 right-4 sm:bottom-4 sm:right-5 text-xs sm:text-xs font-bold text-muted-foreground">
            {notes.length}/500
          </span>
        </div>
      </div>

      {/* Submit Button */}
      <div className="pt-6 pb-10 flex flex-col items-center">
        <button
          onClick={handleSubmit}
          disabled={isSubmitting}
          className={cn(
            "w-full max-w-sm flex items-center justify-center gap-2 px-8 py-4 rounded-2xl text-base font-bold transition-all active:scale-95",
            isSubmitting
              ? "bg-muted text-muted-foreground cursor-not-allowed"
              : "bg-primary hover:bg-primary/90 text-primary-foreground shadow-xl cursor-pointer"
          )}
        >
          {isSubmitting ? (
            <>
              <CircleNotchIcon className="w-5 h-5 animate-spin" />
              {t('settingUpAppointment')}
            </>
          ) : (
            t('confirmBooking')
          )}
        </button>
        <p className="text-muted-foreground text-sm font-medium mt-4">
          {t('freeCancellationNote')}
        </p>
      </div>
    </div>
  );
}
