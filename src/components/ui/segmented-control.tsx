'use client';

import { RadioGroup } from 'radix-ui';
import { cn } from '@/lib/utils';

export interface SegmentOption<T extends string> {
  value: T;
  label: React.ReactNode;
  disabled?: boolean;
}

interface SegmentedControlProps<T extends string> {
  /** Read out by screen readers. */
  label: string;
  options: readonly SegmentOption<T>[];
  value: T;
  onValueChange: (value: T) => void;
  className?: string;
}

/** Picks one of a few choices that all fit on the screen. More than five: use Select. */
export function SegmentedControl<T extends string>({
  label,
  options,
  value,
  onValueChange,
  className,
}: SegmentedControlProps<T>) {
  return (
    <RadioGroup.Root
      aria-label={label}
      value={value}
      onValueChange={(next) => onValueChange(next as T)}
      orientation="horizontal"
      className={cn('flex w-max max-w-full flex-wrap gap-0.5 rounded-[21px] bg-fill p-[3px]', className)}
    >
      {options.map((option) => (
        <RadioGroup.Item
          key={option.value}
          value={option.value}
          disabled={option.disabled}
          className="focus-ring min-h-9 flex-auto whitespace-nowrap rounded-full px-4 font-medium text-muted-ink transition-colors hover:text-foreground disabled:opacity-45 data-[state=checked]:bg-pressed data-[state=checked]:font-semibold data-[state=checked]:text-foreground data-[state=checked]:shadow-thumb max-sm:min-h-11"
        >
          {option.label}
        </RadioGroup.Item>
      ))}
    </RadioGroup.Root>
  );
}
