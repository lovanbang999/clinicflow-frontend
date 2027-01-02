'use client';

import { useId, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { getClinicDateString } from '@/lib/utils/clinic-date';
import { cn } from '@/lib/utils';
import { Input } from './Input';

interface BirthDateInputProps {
  /** `yyyy-MM-dd`, or an empty string. */
  value: string;
  /** Called with a real date, or an empty string while it is not one yet. */
  onValueChange: (value: string) => void;
  /** The question, for example "Date of birth". */
  label: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
}

type Part = 'day' | 'month' | 'year';
const PARTS: { name: Part; digits: number; complete: string }[] = [
  { name: 'day', digits: 2, complete: 'bday-day' },
  { name: 'month', digits: 2, complete: 'bday-month' },
  { name: 'year', digits: 4, complete: 'bday-year' },
];
const EARLIEST_YEAR = 1900;

const split = (value: string): Record<Part, string> => {
  const [year = '', month = '', day = ''] = value.slice(0, 10).split('-');
  return { day, month, year };
};

/** The date as `yyyy-MM-dd`, or an empty string for 31/02, the future and half a date. */
export function toBirthDate({ day, month, year }: Record<Part, string>): string {
  if (year.length !== 4 || Number(year) < EARLIEST_YEAR) return '';
  const text = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
  const date = new Date(`${text}T00:00:00Z`);
  const isReal = !Number.isNaN(date.getTime()) && date.toISOString().startsWith(text);
  return isReal && text <= getClinicDateString() ? text : '';
}

/** Three boxes: nobody scrolls a calendar back to 1948. Pasting 12/03/1948 fills all of them. */
export function BirthDateInput({
  value,
  onValueChange,
  label,
  required,
  disabled,
  className,
}: BirthDateInputProps) {
  const t = useTranslations('ui.birthDate');
  const errorId = useId();
  const boxes = useRef<Partial<Record<Part, HTMLInputElement | null>>>({});
  const [parts, setParts] = useState(() => split(value));
  const [lastValue, setLastValue] = useState(value);
  if (value !== lastValue) {
    setLastValue(value);
    if (value !== toBirthDate(parts) && value !== '') setParts(split(value));
  }

  const isWhole = Boolean(parts.day && parts.month) && parts.year.length === 4;
  const isWrong = isWhole && toBirthDate(parts) === '';

  const update = (next: Record<Part, string>) => {
    setParts(next);
    const date = toBirthDate(next);
    setLastValue(date);
    onValueChange(date);
  };

  return (
    <fieldset disabled={disabled} className={cn('min-w-0', className)}>
      <legend className="mb-1.75 text-sm font-medium">
        {label}
        {required && <span className="text-destructive"> *</span>}
      </legend>
      <div className="grid grid-cols-[1fr_1fr_1.4fr] gap-2">
        {PARTS.map(({ name, digits, complete }, index) => (
          <Input
            key={name}
            ref={(box) => {
              boxes.current[name] = box;
            }}
            aria-label={`${label}, ${t(name)}`}
            aria-invalid={isWrong || undefined}
            aria-describedby={isWrong ? errorId : undefined}
            placeholder={t(name)}
            inputMode="numeric"
            autoComplete={complete}
            required={required}
            maxLength={digits}
            value={parts[name]}
            className="px-2 text-center"
            onPaste={(event) => {
              const [day, month, year] = event.clipboardData
                .getData('text')
                .split(/\D+/)
                .filter(Boolean);
              if (!year || year.length !== 4) return;
              event.preventDefault();
              update({ day, month, year });
            }}
            onChange={(event) => {
              const text = event.target.value.replace(/\D/g, '');
              update({ ...parts, [name]: text });
              const following = PARTS[index + 1];
              if (text.length === digits && following) boxes.current[following.name]?.focus();
            }}
            onKeyDown={(event) => {
              const previous = PARTS[index - 1];
              if (event.key === 'Backspace' && parts[name] === '' && previous) {
                boxes.current[previous.name]?.focus();
              }
            }}
          />
        ))}
      </div>
      {isWrong && (
        <p id={errorId} role="alert" className="mt-1.5 text-sm text-destructive">
          {t('invalid')}
        </p>
      )}
    </fieldset>
  );
}
