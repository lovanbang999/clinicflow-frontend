'use client';

import { useId, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from './Input';
import { Label } from '@/components/ui/label';
import { MoneyInput } from './MoneyInput';
import { SegmentedControl, type SegmentOption } from './SegmentedControl';
import { DateInput } from './DateInput';
import { PasswordInput } from './PasswordInput';
import { SelectBox, type Option } from './SelectBox';
import { Textarea } from './Textarea';
import { cn } from '@/lib/utils';

interface FieldProps {
  label: string;
  hint?: React.ReactNode;
  error?: string | false | null;
  className?: string;
}

type ControlProps = {
  id: string;
  'aria-invalid'?: true;
  'aria-describedby'?: string;
};

/** The label above, the control, and below it a hint or what is wrong. */
export function Field({
  label,
  hint,
  error,
  className,
  children,
}: FieldProps & { children: (props: ControlProps) => React.ReactNode }) {
  const id = useId();
  const noteId = `${id}-note`;
  const note = error || hint;
  return (
    <div className={cn('grid content-start gap-2', className)}>
      <Label htmlFor={id}>{label}</Label>
      {children({
        id,
        ...(error && { 'aria-invalid': true as const }),
        ...(note && { 'aria-describedby': noteId }),
      })}
      {note && (
        <div
          id={noteId}
          role={error ? 'alert' : undefined}
          className={cn('text-sm', error ? 'text-destructive' : 'text-muted-foreground')}
        >
          {note}
        </div>
      )}
    </div>
  );
}

interface TextFieldProps extends FieldProps {
  value: string;
  onValueChange: (value: string) => void;
  /** How many lines. One line without it. */
  rows?: number;
  /** After the number, for example "mmHg". */
  unit?: string;
  type?: 'text' | 'time' | 'email' | 'tel';
  inputMode?: 'numeric' | 'decimal' | 'tel';
  maxLength?: number;
  /** An example. The question itself is the label. */
  placeholder?: string;
  required?: boolean;
  /** Of the text typed in, when it is not the language of the page. */
  lang?: string;
  min?: string;
  max?: string;
  autoFocus?: boolean;
  autoCapitalize?: 'none';
  spellCheck?: boolean;
  /** What the browser may fill in. Off by default: most fields are about somebody else. */
  autoComplete?: string;
  disabled?: boolean;
  onBlur?: () => void;
}

export function TextField({
  label,
  hint,
  error,
  className,
  value,
  onValueChange,
  rows,
  unit,
  type,
  ...rest
}: TextFieldProps) {
  return (
    <Field label={label} hint={hint} error={error} className={className}>
      {(control) =>
        rows ? (
          <Textarea
            {...control}
            rows={rows}
            value={value}
            onChange={(e) => onValueChange(e.target.value)}
            maxLength={rest.maxLength ?? 4000}
            disabled={rest.disabled}
            onBlur={rest.onBlur}
            autoFocus={rest.autoFocus}
          />
        ) : (
          <div className="relative">
            <Input
              {...control}
              autoComplete="off"
              {...rest}
              type={type ?? 'text'}
              value={value}
              onChange={(e) => onValueChange(e.target.value)}
              className={cn(unit && 'pr-16')}
            />
            {unit && (
              <span className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-sm text-muted-foreground">
                {unit}
              </span>
            )}
          </div>
        )
      }
    </Field>
  );
}

interface DateFieldProps extends FieldProps {
  /** `yyyy-MM-dd`, or an empty string. */
  value: string;
  onValueChange: (value: string) => void;
  min?: string;
  max?: string;
  disabled?: boolean;
}

export function DateField({ label, hint, error, className, ...input }: DateFieldProps) {
  return (
    <Field label={label} hint={hint} error={error} className={className}>
      {(control) => <DateInput {...control} {...input} />}
    </Field>
  );
}

/** A day and a time of it, as `yyyy-MM-ddTHH:mm`. Empty until both are there. */
export function DateTimeField({
  label,
  hint,
  error,
  className,
  value,
  onValueChange,
  ...limits
}: DateFieldProps) {
  const t = useTranslations('ui.date');
  const [parts, setParts] = useState(() => value.split('T'));
  const [day = '', time = ''] = parts;
  const change = (nextDay: string, nextTime: string) => {
    setParts([nextDay, nextTime]);
    onValueChange(nextDay && nextTime ? `${nextDay}T${nextTime}` : '');
  };
  return (
    <Field label={label} hint={hint} error={error} className={className}>
      {(control) => (
        <div className="flex flex-wrap items-start gap-2">
          <DateInput
            {...control}
            {...limits}
            className="flex-1 basis-36"
            value={day}
            onValueChange={(next) => change(next, time)}
          />
          <Input
            type="time"
            className="w-auto flex-1 basis-34"
            aria-label={`${label}, ${t('time')}`}
            value={time}
            disabled={limits.disabled}
            onChange={(event) => change(day, event.target.value)}
          />
        </div>
      )}
    </Field>
  );
}

interface PasswordFieldProps extends FieldProps {
  value: string;
  onValueChange: (value: string) => void;
  autoComplete: 'current-password' | 'new-password';
  disabled?: boolean;
}

export function PasswordField({
  label,
  hint,
  error,
  className,
  onValueChange,
  ...input
}: PasswordFieldProps) {
  return (
    <Field label={label} hint={hint} error={error} className={className}>
      {(control) => (
        <PasswordInput
          {...control}
          {...input}
          onChange={(event) => onValueChange(event.target.value)}
        />
      )}
    </Field>
  );
}

export type { Option };

interface SelectFieldProps<T extends string> extends FieldProps {
  options: readonly Option<T>[];
  value: T | '';
  onValueChange: (value: T) => void;
  placeholder?: string;
  disabled?: boolean;
}

export function SelectField<T extends string>({
  label,
  hint,
  error,
  className,
  options,
  value,
  onValueChange,
  placeholder,
  disabled,
}: SelectFieldProps<T>) {
  return (
    <Field label={label} hint={hint} error={error} className={className}>
      {(control) => (
        <SelectBox
          {...control}
          options={options}
          value={value}
          onValueChange={onValueChange}
          placeholder={placeholder}
          disabled={disabled}
          className="w-full"
        />
      )}
    </Field>
  );
}

/** A few choices that all stay visible. */
export function ChoiceField<T extends string>({
  label,
  hint,
  error,
  className,
  options,
  value,
  onValueChange,
}: FieldProps & {
  options: readonly SegmentOption<T>[];
  value: T | '';
  onValueChange: (value: T) => void;
}) {
  return (
    <div className={cn('grid content-start justify-items-start gap-2', className)}>
      <p aria-hidden className="text-sm leading-none font-medium">
        {label}
      </p>
      <SegmentedControl
        label={label}
        options={options}
        value={value as T}
        onValueChange={onValueChange}
      />
      {(error || hint) && (
        <div
          role={error ? 'alert' : undefined}
          className={cn('text-sm', error ? 'text-destructive' : 'text-muted-foreground')}
        >
          {error || hint}
        </div>
      )}
    </div>
  );
}

export function MoneyField({
  label,
  hint,
  error,
  className,
  value,
  onValueChange,
}: FieldProps & {
  value: number | null;
  onValueChange: (value: number | null) => void;
}) {
  return (
    <Field label={label} hint={hint} error={error} className={className}>
      {(control) => <MoneyInput {...control} value={value} onValueChange={onValueChange} />}
    </Field>
  );
}

export function CheckField({
  label,
  hint,
  checked,
  onCheckedChange,
  disabled,
  className,
}: {
  label: React.ReactNode;
  hint?: React.ReactNode;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
  className?: string;
}) {
  const id = useId();
  return (
    <div className={cn('flex items-start gap-3', className)}>
      <Checkbox
        id={id}
        checked={checked}
        disabled={disabled}
        onCheckedChange={(next) => onCheckedChange(next === true)}
      />
      <div className="min-w-0">
        <label htmlFor={id} className="cursor-pointer leading-5.5">
          {label}
        </label>
        {hint && <p className="text-sm text-muted-foreground">{hint}</p>}
      </div>
    </div>
  );
}
