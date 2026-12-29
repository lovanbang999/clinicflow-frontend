'use client';

import * as React from 'react';
import { endOfDay } from 'date-fns';
import { CalendarBlankIcon } from '@phosphor-icons/react';
import { DateRange } from 'react-day-picker';
import { useTranslations } from 'next-intl';

import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { useCalendarFormat } from '@/hooks/useFormat';

interface DateRangePickerProps {
  className?: string;
  date: DateRange | undefined;
  setDate: (date: DateRange | undefined) => void;
  align?: 'start' | 'center' | 'end';
}

export function DateRangePicker({
  className,
  date,
  setDate,
  align = 'start',
}: DateRangePickerProps) {
  const formats = useCalendarFormat();
  const t = useTranslations('adminAnalytics');

  return (
    <div className={cn('grid gap-2', className)}>
      <Popover>
        <PopoverTrigger asChild>
          <Button
            id="date"
            variant={'outline'}
            className={cn(
              'w-[260px] justify-start text-left font-normal h-10 rounded-xl border-border',
              !date && 'text-muted-foreground'
            )}
          >
            <CalendarBlankIcon className="mr-2 h-4 w-4 text-primary" />
            {date?.from ? (
              date.to ? (
                <>
                  {formats.date(date.from)} -{' '}
                  {formats.date(date.to)}
                </>
              ) : (
                formats.date(date.from)
              )
            ) : (
              <span>{t('filter.pick-date')}</span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0 rounded-2xl shadow-xl border-border" align={align}>
          <Calendar
            initialFocus
            mode="range"
            defaultMonth={date?.from}
            selected={date}
            // The calendar gives midnight, which would leave out the last day
            onSelect={(range) => setDate(range?.to ? { ...range, to: endOfDay(range.to) } : range)}
            numberOfMonths={2}
          />
        </PopoverContent>
      </Popover>
    </div>
  );
}
