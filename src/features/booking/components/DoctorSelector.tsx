'use client';

import { useDoctorName } from '@/hooks/useDoctorName';
import { useState, useEffect } from 'react';
import { Doctor, Booking } from '@/types';
import { doctorsApi } from '@/features/doctors/api/doctors';
import { cn } from '@/lib/utils';
import { CheckIcon, CircleNotchIcon, StarIcon } from '@phosphor-icons/react';
import { useBookingStore } from '@/features/booking/store/bookingStore';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { bookingsApi } from '@/features/booking/api/bookings';
import { getClinicDateString } from '@/lib/utils/clinic-date';
import { useFormat } from '@/hooks/useFormat';
import { useSpecialtyName } from '@/hooks/useSpecialtyName';

interface DoctorSelectorProps {
  onSelect?: (doctor: Doctor) => void;
}

export function DoctorSelector({ onSelect }: DoctorSelectorProps) {
  const specialtyName = useSpecialtyName();
  const formats = useFormat();
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const { selectedDoctor, setSelectedDoctor, selectedService } = useBookingStore();
  const t = useTranslations('booking');
  const doctorName = useDoctorName();

  const [bookedDoctorIds, setBookedDoctorIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        setLoading(true);
        // Fetch both doctors and current user's bookings concurrently
        const [doctorsData, myBookingsRes] = await Promise.all([
          doctorsApi.getAll({
            ...(selectedService?.id ? { serviceId: selectedService.id } : {}),
          }),
          bookingsApi.getMyBookings().catch(() => null)
        ]);

        setDoctors(doctorsData);

        const myBookings = myBookingsRes?.bookings || [];

        // Find active bookings to disable same-doctor booking (typically for "today" or any active upcoming)
        // Here we block doctors the patient has any active booking today
        const todayStr = getClinicDateString();
        const activeToday = myBookings.filter((b: Booking) => {
          // The API sends calendar dates at midnight UTC, so read them back in UTC.
          const bDateStr = b.bookingDate ? new Date(b.bookingDate).toISOString().split('T')[0] : '';
          const isActive = !['COMPLETED', 'CANCELLED', 'NO_SHOW'].includes(b.status);
          return bDateStr === todayStr && isActive;
        });

        setBookedDoctorIds(new Set(activeToday.map((b: Booking) => b.doctorId)));
      } catch (error) {
        void error;
      } finally {
        setLoading(false);
      }
    };

    fetchDoctors();
  }, [selectedService]);

  const handleDoctorClick = (doctor: Doctor) => {
    setSelectedDoctor(doctor);
    onSelect?.(doctor);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <CircleNotchIcon className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  if (doctors.length === 0) {
    return (
      <div className="text-center py-20 bg-surface rounded-2xl border border-dashed border-border">
        <Image alt="" src="/empty-state/doctors.svg" width={200} height={200} className="mx-auto mb-6 opacity-80" />
        <p className="text-muted-foreground font-medium text-lg">{t('doctorSelector.noDoctorsAvailable')}</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {doctors.map((doctor) => {
        const isSelected = selectedDoctor?.id === doctor.id;
        const hasBookedToday = bookedDoctorIds.has(doctor.id);

        return (
          <div
            key={doctor.id}
            className={cn(
              'group relative p-5 sm:p-8 transition-all duration-300 rounded-2xl border-2 bg-card flex flex-col items-center text-center',
              hasBookedToday
                ? 'opacity-50 grayscale select-none border-border '
                : isSelected
                ? 'border-primary shadow-2xl -translate-y-1 cursor-pointer'
                : 'border-border hover:border-primary/25 hover:shadow-xl cursor-pointer'
            )}
            onClick={() => !hasBookedToday && handleDoctorClick(doctor)}
          >
            {hasBookedToday && (
              <div className="absolute top-4 right-4 z-30">
                <div className="bg-warn-soft text-warn text-xs font-bold px-3 py-1 rounded-full border border-warn/25 shadow-sm flex items-center gap-1">
                  <span>⌚</span> {t('doctorSelector.alreadyBookedToday')}
                </div>
              </div>
            )}

            {isSelected && (
              <div className="absolute top-5 right-5 w-6 h-6 bg-primary rounded-full flex items-center justify-center animate-in zoom-in-50 duration-300 z-20">
                <CheckIcon className="w-3.5 h-3.5 text-primary-foreground stroke-[3]" />
              </div>
            )}

            <div className="relative mb-4 sm:mb-6 mt-1 sm:mt-2">
              <div className={cn(
                "w-20 h-20 sm:w-24 sm:h-24 rounded-2xl sm:rounded-2xl flex items-center justify-center overflow-hidden transition-transform duration-300 shrink-0",
                !hasBookedToday && "",
                isSelected ? "bg-soft ring-4 ring-primary/25" : "bg-soft "
              )}>
                {doctor.avatar ? (
                  <Image src={doctor.avatar} alt={doctor.fullName} width={96} height={96} className="w-full h-full object-cover" />
                ) : (
                  <Image 
                    src={doctor.gender === 'FEMALE' ? '/images/avatars/doctor-female.png' : '/images/avatars/doctor-male.png'} 
                    alt="" 
                    width={96} 
                    height={96} 
                    className="w-full h-full object-cover" 
                  />
                )}
              </div>
              <div className={cn(
                "absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-card flex items-center justify-center z-10 shadow-sm border border-border ",
                hasBookedToday && "opacity-0"
              )}>
                <div className="w-3.5 h-3.5 rounded-full bg-done border-2 border-card box-content"></div>
              </div>
            </div>

            <div className="flex-1 w-full space-y-0.5 sm:space-y-1">
              <h3 className="font-bold text-lg sm:text-xl text-foreground group-hover:text-primary transition-colors">
                {doctorName(doctor.fullName)}
              </h3>
              
              {doctor.specialties && doctor.specialties.length > 0 && (
                <p className={cn(
                  "text-sm font-medium transition-colors",
                  isSelected ? "text-primary" : "text-muted-foreground group-hover:text-muted-ink "
                )}>
                  {specialtyName(doctor.specialties[0])}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-center gap-3 pt-3 pb-2">
                <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface border border-border font-medium">
                  <StarIcon className="w-4 h-4 fill-warn text-warn" />
                  <span className="text-sm text-foreground">
                    {Number(doctor.rating).toFixed(1)}
                  </span>
                  <span className="text-xs text-muted-foreground font-normal">
                    ({doctor.reviewCount} {t('doctorSelector.reviews')})
                  </span>
                </div>
                
                {/* Consultation Fee */}
                <div className={cn(
                  "flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold border shadow-sm",
                  !doctor.consultationFee || doctor.consultationFee === 0
                    ? "bg-done-soft text-done border-done/25 "
                    : "bg-soft text-primary border-primary/25 "
                )}>
                  {!doctor.consultationFee || Number(doctor.consultationFee) === 0 
                    ? t('selection.free')
                    : formats.money(doctor.consultationFee)}
                </div>
              </div>

              <p className="text-muted-foreground text-xs sm:text-sm leading-relaxed mt-2 sm:mt-4 line-clamp-2">
                {doctor.bio || `${t('doctorSelector.specialist')} ${doctor.specialties?.[0] || t('doctorSelector.generalPractice')} ${t('doctorSelector.experience', { years: doctor.yearsOfExperience })}`}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
