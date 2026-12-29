'use client';

import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { CircleNotchIcon, ClockIcon, SunHorizonIcon, SunIcon } from '@phosphor-icons/react';
import { useBookingStore } from '@/features/booking/store/bookingStore';
import { schedulesApi } from '@/features/schedules/api/schedules';
import { usersApi } from '@/features/users/api/users';
import { formatDate } from 'date-fns';
import { useAuthStore } from '@/lib/store/authStore';
import { toast } from 'sonner';
import { useRouter } from '@/i18n/navigation';
import { useTranslations } from 'next-intl';

interface TimeSlot {
  time: string;
  available: boolean;
  bookedCount: number;
  maxSlots: number;
}

interface TimeSlotGridProps {
  onSelect?: (timeSlot: string) => void;
}

export function TimeSlotGrid({ onSelect }: TimeSlotGridProps) {
  const router = useRouter();
  const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([]);
  const [loading, setLoading] = useState(false);
  const { user } = useAuthStore();
  const { selectedTimeSlot, setSelectedTimeSlot, selectedDate, selectedDoctor, selectedService } = useBookingStore();
  const t = useTranslations('booking');

  useEffect(() => {
    const fetchTimeSlots = async () => {
      // For Consultation flow, serviceId is not required
      if (!selectedDate || !selectedDoctor) {
        setTimeSlots([]);
        return;
      }

      try {
        setLoading(true);
        
        // Format date as YYYY-MM-DD
        const dateStr = formatDate(selectedDate, 'yyyy-MM-dd');
        
        let profileId = user?.patientProfile?.id;

        if (!profileId && user) {
          try {
            const profile = await usersApi.getMyProfile();
            useAuthStore.getState().setUser(profile);
            profileId = profile.patientProfile?.id;
          } catch (err) {
            void err;
          }
        }

        if (!profileId) {
          toast.error(t('loginRequired'));
          setTimeSlots([]);
          // router.push('/login'); // Avoid forcing navigation if just browsing as guest, wait, TimeSlotGrid should just show empty or default?
          // Actually, if we require login to see slots, pushing to login is somewhat jarring but let's keep it consistent.
          router.push('/login');
          return;
        }

        // Fetch available slots from API
        const slots = await schedulesApi.getAvailableSlots({
          doctorId: selectedDoctor.id,
          patientId: user?.id, // Backend expects patientId (userId)
          date: dateStr,
          serviceId: selectedService?.id,
        });

        // Transform API response to TimeSlot format
        const transformedSlots = slots.map(slot => ({
          time: slot.time,
          available: slot.available,
          bookedCount: slot.bookedCount,
          maxSlots: slot.maxSlots,
        }));

        setTimeSlots(transformedSlots);
      } catch (error) {
        void error;
        // Generate default slots if API fails
        setTimeSlots(generateDefaultTimeSlots());
      } finally {
        setLoading(false);
      }
    };

    fetchTimeSlots();
  }, [router, selectedDate, selectedDoctor, selectedService, user, user?.patientProfile?.id, t]);

  const generateDefaultTimeSlots = (): TimeSlot[] => {
    const slots: TimeSlot[] = [];
    const startHour = 8; // 8 AM
    const endHour = 17; // 5 PM

    for (let hour = startHour; hour < endHour; hour++) {
      for (let minute = 0; minute < 60; minute += 30) {
        const time = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
        slots.push({
          time,
          available: Math.random() > 0.3, // Randomly mark some as unavailable
          bookedCount: Math.floor(Math.random() * 3),
          maxSlots: 3,
        });
      }
    }

    return slots;
  };

  const handleTimeSlotClick = (slot: TimeSlot) => {
    if (!slot.available) return;
    
    setSelectedTimeSlot(slot.time);
    onSelect?.(slot.time);
  };

  if (!selectedDate || !selectedDoctor) {
    return (
      <div className="w-full max-w-4xl mx-auto text-center py-20 bg-surface rounded-2xl border-2 border-dashed border-border">
        <ClockIcon className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
        <p className="text-muted-foreground font-medium text-lg">{t('selectDateAndDoctor')}</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="w-full max-w-4xl mx-auto flex items-center justify-center py-24 bg-card rounded-2xl border-2 border-border shadow-xl">
        <CircleNotchIcon className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  if (timeSlots.length === 0) {
    return (
      <div className="w-full max-w-4xl mx-auto text-center py-20 bg-surface rounded-2xl border-2 border-dashed border-border">
        <ClockIcon className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
        <p className="text-muted-foreground font-medium text-lg">{t('noTimeSlotsAvailable')}</p>
      </div>
    );
  }

  // Group time slots by time period
  const morningSlots = timeSlots.filter(slot => {
    const hour = parseInt(slot.time.split(':')[0]);
    return hour < 12;
  });

  const afternoonSlots = timeSlots.filter(slot => {
    const hour = parseInt(slot.time.split(':')[0]);
    return hour >= 12;
  });

  const renderSlots = (slots: TimeSlot[], title: string, isMorning: boolean) => (
    <div className="mb-10 last:mb-0">
      <div className="flex items-center gap-3 mb-6">
        <div className={cn(
          "w-10 h-10 rounded-xl flex items-center justify-center shrink-0",
          isMorning ? "bg-warn-soft " : "bg-lab-soft "
        )}>
          {isMorning ? (
            <SunIcon className="w-5 h-5 text-warn" />
          ) : (
            <SunHorizonIcon className="w-5 h-5 text-lab" />
          )}
        </div>
        <h3 className="text-lg font-bold text-foreground">
          {title}
        </h3>
      </div>
      
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-2.5 sm:gap-4">
        {slots.map((slot) => {
          const isSelected = selectedTimeSlot === slot.time;
          const slotsLeft = slot.maxSlots - slot.bookedCount;
          const isNearlyFull = slot.available && slotsLeft === 1 && slot.maxSlots > 1;

          return (
            <button
              key={slot.time}
              onClick={() => handleTimeSlotClick(slot)}
              disabled={!slot.available}
              className={cn(
                'group px-4 py-3 sm:py-3.5 rounded-2xl text-sm font-bold transition-all duration-300 cursor-pointer',
                'flex flex-col items-center justify-center shadow-sm relative overflow-hidden',
                // Available & Unselected
                slot.available && !isSelected && !isNearlyFull && 'bg-card border-2 border-border hover:border-primary/25 hover:shadow-xl hover:text-primary text-muted-ink ',
                // Nearly Full & Unselected
                slot.available && !isSelected && isNearlyFull && 'bg-warn-soft border-2 border-warn/25 hover:border-warn/25 hover:shadow-xl text-warn ',
                // Selected
                slot.available && isSelected && 'bg-primary text-primary-foreground shadow-lg border-2 border-primary scale-105 hover:bg-primary/90 z-10',
                // Unavailable
                !slot.available && 'bg-surface border-2 border-transparent text-muted-foreground cursor-not-allowed opacity-60 shadow-none'
              )}
            >
              <span className="relative z-10">{slot.time}</span>
              
              {slot.available && (
                <div className={cn(
                  "mt-1 text-xs font-medium transition-colors relative z-10",
                  isSelected ? "text-primary-foreground" : isNearlyFull ? "text-warn" : "text-muted-foreground"
                )}>
                  {slotsLeft > 1 ? t('slots.available') : t('slots.nearlyFull', { count: slotsLeft })}
                </div>
              )}
              
              {!slot.available && (
                <div className="mt-1 text-xs font-medium text-muted-foreground opacity-60 relative z-10">
                  {t('slots.full')}
                </div>
              )}

              {/* Decorative progress-like background for nearly full */}
              {isNearlyFull && !isSelected && (
                <div className="absolute inset-x-0 bottom-0 h-1 bg-warn-soft">
                  <div className="h-full bg-warn w-2/3"></div>
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="w-full max-w-4xl mx-auto bg-card rounded-2xl border-2 border-border p-4 sm:p-6 md:p-8 shadow-xl">
      {morningSlots.length > 0 && renderSlots(morningSlots, t('morningSlots'), true)}
      {morningSlots.length > 0 && afternoonSlots.length > 0 && (
        <div className="w-full h-px bg-muted/80 my-8"></div>
      )}
      {afternoonSlots.length > 0 && renderSlots(afternoonSlots, t('afternoonSlots'), false)}
    </div>
  );
}
