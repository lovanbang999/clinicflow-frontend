'use client';

import * as React from 'react';
import { Control, Controller, FieldValues, Path, RegisterOptions } from 'react-hook-form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { useTranslations } from 'next-intl';

interface FormSelectProps<T extends FieldValues> {
  control: Control<T>;
  name: Path<T>;
  options: { label: string; value: string }[];
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  rules?: RegisterOptions<T, Path<T>>;
}

export function FormSelect<T extends FieldValues>({
  control,
  name,
  options,
  placeholder,
  className,
  disabled,
  rules,
}: FormSelectProps<T>) {
  const t = useTranslations('common');
  return (
    <Controller
      control={control}
      name={name}
      rules={rules}
      render={({ field, fieldState }) => (
        <Select
          onValueChange={field.onChange}
          defaultValue={field.value}
          value={field.value}
          disabled={disabled}
        >
          <SelectTrigger 
            ref={field.ref}
            className={cn(
              "w-full bg-surface border-border rounded-xl h-12 text-sm font-bold focus:bg-card focus:border-primary outline-none transition-all",
              fieldState.error && "border-destructive/25 bg-destructive-soft focus:border-destructive focus:ring-destructive/25",
              className
            )}
          >
            <SelectValue placeholder={placeholder ?? t('select')} />
          </SelectTrigger>
          <SelectContent position="popper" sideOffset={4} className="rounded-xl border-border shadow-xl">
            {options.map((option) => (
              <SelectItem 
                key={option.value} 
                value={option.value}
                className="text-sm font-medium py-2.5 rounded-lg focus:bg-soft focus:text-primary"
              >
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
    />
  );
}
