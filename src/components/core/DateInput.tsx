'use client';

import { useId, useState } from 'react';
import dynamic from 'next/dynamic';
import { useTranslations } from 'next-intl';
import { CalendarBlankIcon } from '@phosphor-icons/react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { fromTyped, toTyped, withSlashes } from '@/lib/utils/typed-date';
import { Button } from './Button';
import { Icon } from './Icon';
import { Input } from './Input';

const CalendarPopup = dynamic(() => import('./CalendarPopup'), {
  loading: () => (
    <Skeleton className="h-95.5 w-70 max-sm:h-102.5 max-sm:w-[min(308px,100vw-40px)]" />
  ),
});

interface DateInputProps extends Omit<
  React.ComponentProps<typeof Input>,
  'type' | 'value' | 'onChange' | 'min' | 'max'
> {
  /** `yyyy-MM-dd`, or an empty string. */
  value: string;
  /** Called with a real day, or an empty string while it is not one yet. */
  onValueChange: (value: string) => void;
  min?: string;
  max?: string;
}

/**
 * The only date picker: type the day, or pick it from the calendar.
 * In a form use `DateField`, for a day of birth `BirthDateInput`.
 */
export function DateInput({
  value,
  onValueChange,
  min,
  max,
  disabled,
  className,
  onBlur,
  'aria-invalid': isMarked,
  'aria-describedby': noteId,
  ...props
}: DateInputProps) {
  const t = useTranslations('ui.date');
  const errorId = useId();
  const [text, setText] = useState(() => toTyped(value));
  const [lastValue, setLastValue] = useState(value);
  const [isOpen, setIsOpen] = useState(false);
  const [isLeft, setIsLeft] = useState(true);
  if (value !== lastValue) {
    setLastValue(value);
    // A page that puts another day in its place waits until the typing is over
    if (isLeft && value !== fromTyped(text)) setText(toTyped(value));
  }

  const typed = fromTyped(text);
  const error = !text
    ? null
    : !typed
      ? (isLeft || text.length >= 10) && t('invalid')
      : min && typed < min
        ? t('early', { day: toTyped(min) })
        : max && typed > max
          ? t('late', { day: toTyped(max) })
          : null;

  const send = (next: string) => {
    if (next !== value) onValueChange(next);
  };

  return (
    <div className={cn('min-w-0', className)}>
      <div className="relative">
        <Input
          autoComplete="off"
          inputMode="numeric"
          placeholder={t('placeholder')}
          {...props}
          disabled={disabled}
          value={text}
          data-wrong-date={(!!text && !typed) || !!error || undefined}
          aria-invalid={isMarked || !!error || undefined}
          aria-describedby={[noteId, error && errorId].filter(Boolean).join(' ') || undefined}
          className="pr-11 tabular-nums"
          onChange={(event) => {
            const next = withSlashes(event.target.value, text);
            setIsLeft(false);
            setText(next);
            send(fromTyped(next));
          }}
          onBlur={(event) => {
            setIsLeft(true);
            // What the page holds is what counts: a list or a report always has a day
            if (value || typed) setText(toTyped(value || typed));
            onBlur?.(event);
          }}
        />
        <Popover modal open={isOpen} onOpenChange={setIsOpen}>
          <PopoverTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              disabled={disabled}
              aria-label={t('open')}
              // Leaving the box can show an error and move the button away from under the click
              onMouseDown={(event) => event.preventDefault()}
              className="absolute top-1/2 right-1 -translate-y-1/2 text-muted-foreground max-sm:min-w-9"
            >
              <Icon icon={CalendarBlankIcon} active={isOpen} size={18} />
            </Button>
          </PopoverTrigger>
          <PopoverContent
            align="end"
            collisionPadding={8}
            aria-label={t('calendar')}
            className="max-h-(--radix-popover-content-available-height) w-auto overflow-y-auto p-3"
          >
            <CalendarPopup
              value={typed}
              min={min}
              max={max}
              onPick={(day) => {
                setText(toTyped(day));
                send(day);
                setIsOpen(false);
              }}
            />
          </PopoverContent>
        </Popover>
      </div>
      {error && (
        <p id={errorId} role="alert" className="mt-1.5 text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
