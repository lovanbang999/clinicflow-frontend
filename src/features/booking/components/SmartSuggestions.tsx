'use client';

import { format } from 'date-fns';
import { useState, useEffect } from 'react';
import { CaretRightIcon, LightbulbIcon, TrendUpIcon } from '@phosphor-icons/react';
import { useBookingStore } from '@/features/booking/store/bookingStore';
import { schedulesApi } from '@/features/schedules/api/schedules';
import { SmartSuggestion } from '@/types';
import { useTranslations } from 'next-intl';
import { useFormat } from '@/hooks/useFormat';

export function SmartSuggestions() {
  const formats = useFormat();
  const [suggestions, setSuggestions] = useState<SmartSuggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const { selectedDoctor, selectedService, setSelectedDate, setSelectedTimeSlot, setCurrentStep } = useBookingStore();
  const t = useTranslations('booking.smartSuggestions');

  useEffect(() => {
    const fetchSuggestions = async () => {
      if (!selectedDoctor || !selectedService) {
        setSuggestions([]);
        return;
      }

      try {
        setLoading(true);
        
        // Get suggestions for the next 7 days
        const today = new Date();
        const endDate = new Date(today);
        endDate.setDate(endDate.getDate() + 7);

        const data = await schedulesApi.getSmartSuggestions({
          doctorId: selectedDoctor.id,
          serviceId: selectedService.id,
          startDate: format(today, 'yyyy-MM-dd'),
          endDate: format(endDate, 'yyyy-MM-dd'),
          limit: 3,
        });

        setSuggestions(data);
      } catch (error) {
        void error;
        setSuggestions([]);
      } finally {
        setLoading(false);
      }
    };

    fetchSuggestions();
  }, [selectedDoctor, selectedService]);

  const handleSelectSuggestion = (suggestion: SmartSuggestion) => {
    const date = new Date(suggestion.date);
    setSelectedDate(date);
    setSelectedTimeSlot(suggestion.time);
    setCurrentStep(5); // Skip to confirmation
  };

  if (!selectedDoctor || !selectedService || loading || !suggestions || suggestions.length === 0) {
    return null;
  }

  return (
    <div className="w-full bg-lab-soft rounded-[16px] md:rounded-2xl border-2 border-lab/25 p-4 sm:p-8 shadow-xl">
      <div className="flex items-center gap-4 mb-8">
        <div className="w-12 h-12 rounded-2xl bg-lab-soft flex items-center justify-center shrink-0">
          <LightbulbIcon className="w-6 h-6 text-lab" />
        </div>
        <div>
          <h3 className="font-bold text-xl text-foreground">{t('title')}</h3>
          <p className="text-sm font-semibold text-lab mt-0.5">{t('subtitle')}</p>
        </div>
      </div>

      <div className="space-y-4">
        {suggestions.map((suggestion) => (
          <div
            key={`${suggestion.date}-${suggestion.time}`}
            onClick={() => handleSelectSuggestion(suggestion)}
            className="group relative bg-card rounded-2xl border-2 border-card hover:border-lab/25 p-5 shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer flex items-center justify-between"
          >
            <div className="flex items-center gap-4">
              <div className="w-8 h-8 md:w-12 md:h-12 md:rounded-[16px] rounded-[8px] bg-lab-soft flex items-center justify-center shrink-0 group-hover:bg-lab transition-colors duration-300">
                <TrendUpIcon className="w-5 h-5 text-lab group-hover:text-primary-foreground transition-colors duration-300" />
              </div>
              
              <div>
                <h4 className="font-bold text-foreground group-hover:text-lab transition-colors">
                  {formats.date(suggestion.date)}
                </h4>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-sm font-bold text-muted-ink">
                    {suggestion.time}
                  </span>
                  <span className="w-1 h-1 rounded-full bg-fill-strong"></span>
                  <span className="text-xs font-bold text-done bg-done-soft px-2 py-0.5 rounded-md">
                    {t('slotsLeft', { slots: suggestion.availableSlots })}
                  </span>
                </div>
              </div>
            </div>

            <div className="w-10 h-10 rounded-full bg-surface flex items-center justify-center shrink-0 group-hover:bg-lab-soft transition-colors duration-300">
              <CaretRightIcon className="w-5 h-5 text-muted-foreground group-hover:text-lab" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
