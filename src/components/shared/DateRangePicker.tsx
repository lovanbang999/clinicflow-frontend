'use client';

import * as React from 'react';
import { endOfDay, format } from 'date-fns';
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
  const t = useTranslations('adminAnalytics');

  return (
    <div className={cn('grid gap-2', className)}>
      <Popover>
        <PopoverTrigger asChild>
          <Button
            id="date"
            variant={'outline'}
            className={cn(
              'w-[260px] justify-start text-left font-normal h-10 rounded-xl border-slate-200',
              !date && 'text-muted-foreground'
            )}
          >
            <CalendarBlankIcon className="mr-2 h-4 w-4 text-[#1392ec]" />
            {date?.from ? (
              date.to ? (
                <>
                  {format(date.from, 'dd/MM/yyyy')} -{' '}
                  {format(date.to, 'dd/MM/yyyy')}
                </>
              ) : (
                format(date.from, 'dd/MM/yyyy')
              )
            ) : (
              <span>{t('filter.pick-date')}</span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0 rounded-2xl shadow-xl border-slate-200" align={align}>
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
