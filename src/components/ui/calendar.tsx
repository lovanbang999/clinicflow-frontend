'use client';

import * as React from 'react';
import { CaretDownIcon, CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react';
import { DayPicker, getDefaultClassNames } from 'react-day-picker';
import { buttonVariants } from '@/components/core/styles';
import { cn } from '@/lib/utils';

const ARROWS = {
  left: CaretLeftIcon,
  right: CaretRightIcon,
  up: CaretDownIcon,
  down: CaretDownIcon,
};

function Calendar({
  className,
  classNames,
  components,
  ...props
}: React.ComponentProps<typeof DayPicker>) {
  const own = getDefaultClassNames();
  const arrow = cn(
    buttonVariants({ variant: 'ghost', size: 'icon' }),
    'z-1 aria-disabled:opacity-40',
  );
  return (
    <DayPicker
      className={cn(
        'w-fit [--cell-size:--spacing(10)] max-sm:[--cell-size:min(--spacing(11),(100vw-40px)/7)]',
        className,
      )}
      classNames={{
        months: cn('relative', own.months),
        month: cn('grid gap-2', own.month),
        nav: cn('absolute inset-x-0 top-0 flex items-center justify-between', own.nav),
        button_previous: cn(arrow, own.button_previous),
        button_next: cn(arrow, own.button_next),
        month_caption: cn(
          'flex h-10 items-center justify-center px-10 font-semibold',
          own.month_caption,
        ),
        dropdowns: cn('flex items-center gap-1', own.dropdowns),
        // The list itself lies over the words, unseen, so the phone opens its own
        dropdown_root: cn(
          'relative rounded-lg transition-colors hover:bg-fill has-focus-visible:outline-2 has-focus-visible:outline-ring',
          own.dropdown_root,
        ),
        dropdown: cn(
          'absolute inset-0 w-full cursor-pointer bg-popover text-base opacity-0',
          own.dropdown,
        ),
        caption_label: cn(
          'flex h-9 items-center gap-1 px-2 whitespace-nowrap select-none',
          own.caption_label,
        ),
        month_grid: cn('border-collapse', own.month_grid),
        weekday: cn(
          'size-(--cell-size) text-center text-xs font-medium text-muted-foreground',
          own.weekday,
        ),
        day: cn('group/day p-0 text-center', own.day),
        day_button: cn(
          'focus-ring size-(--cell-size) cursor-pointer rounded-lg tabular-nums transition-colors hover:bg-fill disabled:cursor-not-allowed disabled:hover:bg-transparent',
          'group-data-[selected=true]/day:bg-primary group-data-[selected=true]/day:font-semibold group-data-[selected=true]/day:text-primary-foreground group-data-[selected=true]/day:hover:bg-primary',
          own.day_button,
        ),
        today: cn('font-bold text-primary', own.today),
        outside: cn('text-muted-foreground', own.outside),
        disabled: cn('text-muted-foreground line-through opacity-50', own.disabled),
        hidden: cn('invisible', own.hidden),
        ...classNames,
      }}
      components={{
        Chevron: ({ orientation = 'down', className: place }) => {
          const Arrow = ARROWS[orientation];
          return <Arrow aria-hidden size={orientation === 'down' ? 14 : 18} className={place} />;
        },
        ...components,
      }}
      {...props}
    />
  );
}

export { Calendar };
