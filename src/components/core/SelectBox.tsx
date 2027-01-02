'use client';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export interface Option<T extends string = string> {
  value: T;
  label: string;
  disabled?: boolean;
}

interface SelectBoxProps<T extends string> extends Omit<
  React.ComponentProps<typeof SelectTrigger>,
  'value' | 'onChange' | 'children'
> {
  options: readonly Option<T>[];
  value: T | '';
  onValueChange: (value: T) => void;
  placeholder?: string;
}

/** The list on its own, for a toolbar. Give it an `aria-label`. In a form use `SelectField`. */
export function SelectBox<T extends string>({
  options,
  value,
  onValueChange,
  placeholder,
  disabled,
  ...trigger
}: SelectBoxProps<T>) {
  return (
    <Select value={value} onValueChange={(next) => onValueChange(next as T)} disabled={disabled}>
      <SelectTrigger {...trigger}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value} disabled={option.disabled}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
