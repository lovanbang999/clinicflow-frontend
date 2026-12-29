'use client';

import { useState } from 'react';
import { CalendarBlankIcon, CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react';
import { cn } from '@/lib/utils';
import { useBookingStore } from '@/features/booking/store/bookingStore';
import { SmartSuggestions } from './SmartSuggestions';
import { useTranslations } from 'next-intl';

interface DatePickerProps {
  onSelect?: (date: Date) => void;
}

export function DatePicker({ onSelect }: DatePickerProps) {
  const tTerm = useTranslations('ui.terms');
  const t = useTranslations('booking.datePicker');
  const WEEKDAYS = t.raw('weekdays') as string[];
  const MONTHS = t.raw('months') as string[];

  const { selectedDate, setSelectedDate } = useBookingStore();
  const [currentMonth, setCurrentMonth] = useState(selectedDate ? new Date(selectedDate) : new Date());

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    return { daysInMonth, startingDayOfWeek, year, month };
  };

  const handleDateClick = (day: number) => {
    const newDate = new Date(
      currentMonth.getFullYear(),
      currentMonth.getMonth(),
      day
    );

    // Don't allow selecting past dates
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (newDate < today) return;

    setSelectedDate(newDate);
    onSelect?.(newDate);
  };

  const handlePreviousMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1));
  };

  const handleNextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1));
  };

  const { daysInMonth, startingDayOfWeek, year, month } = getDaysInMonth(currentMonth);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const days: (number | null)[] = [
    ...Array(startingDayOfWeek).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col xl:flex-row items-center xl:items-start justify-center gap-8 px-2 sm:px-0">
      {/* Calendar Container */}
      <div className="w-full max-w-[340px] sm:max-w-md xl:w-[420px] bg-card rounded-[16px] md:rounded-2xl border-2 border-border p-4 sm:p-8 shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <button
            onClick={handlePreviousMonth}
            className="p-2.5 hover:bg-surface text-muted-foreground hover:text-primary rounded-2xl transition-colors active:scale-95"
            aria-label={tTerm('previousMonth')}
          >
            <CaretLeftIcon className="w-6 h-6" />
          </button>

          <div className="flex items-center gap-3">
            <div className="hidden md:flex w-10 h-10 rounded-xl bg-soft items-center justify-center">
              <CalendarBlankIcon className="w-5 h-5 text-primary" />
            </div>
            <h2 className="text-xl font-bold text-foreground">
              {MONTHS[month]} {year}
            </h2>
          </div>

          <button
            onClick={handleNextMonth}
            className="p-2.5 hover:bg-surface text-muted-foreground hover:text-primary rounded-2xl transition-colors active:scale-95"
            aria-label={tTerm('nextMonth')}
          >
            <CaretRightIcon className="w-6 h-6" />
          </button>
        </div>

        {/* Weekday headers */}
        <div className="grid grid-cols-7 gap-2 mb-4">
          {WEEKDAYS.map((day) => (
            <div
              key={day}
              className="text-center text-xs font-medium text-muted-foreground py-2"
            >
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-2 mb-6">
          {days.map((day, index) => {
            if (day === null) {
              return <div key={`empty-${index}`} />;
            }

            const date = new Date(year, month, day);
            date.setHours(0, 0, 0, 0);
            const isPast = date < today;
            const isToday = date.getTime() === today.getTime();
            const isSelected = selectedDate &&
              date.getTime() === new Date(selectedDate).setHours(0, 0, 0, 0);

            return (
              <button
                key={day}
                onClick={() => handleDateClick(day)}
                disabled={isPast}
                className={cn(
                  'aspect-square rounded-[14px] text-sm font-semibold transition-all duration-300',
                  'flex items-center justify-center',
                  // Disabled / Past dates
                  isPast && 'text-muted-foreground cursor-not-allowed opacity-50',
                  // Normal dates
                  !isPast && !isSelected && !isToday && 'text-muted-ink hover:bg-surface hover:text-primary ',
                  // Today (unselected)
                  isToday && !isSelected && 'border-2 border-primary/25 text-primary bg-soft hover:bg-soft ',
                  // Selected
                  isSelected && 'bg-primary text-primary-foreground shadow-lg scale-105 hover:bg-primary/90 font-bold'
                )}
              >
                {day}
              </button>
            );
          })}
        </div>

        {/* Legend / Status Indicators */}
        <div className="pt-6 border-t border-border flex items-center justify-between px-2">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-primary shadow-sm"></div>
            <span className="text-xs font-medium text-muted-foreground">{t('selected')}</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full border-2 border-primary/25 bg-soft"></div>
            <span className="text-xs font-medium text-muted-foreground">{t('today')}</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-muted border border-border"></div>
            <span className="text-xs font-medium text-muted-foreground">{t('past')}</span>
          </div>
        </div>
      </div>

      {/* Suggestions Container */}
      <div className="w-full max-w-md xl:w-[420px] mx-auto xl:mx-0 shrink-0">
        <SmartSuggestions />
      </div>
    </div>
  );
}
