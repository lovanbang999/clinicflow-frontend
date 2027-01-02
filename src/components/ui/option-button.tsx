'use client';

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

/**
 * Reusable selectable option button (time slots, day pickers, filter pills).
 * Uses `aria-pressed` so selection state is both accessible and centrally styled.
 */
export const optionButtonVariants = cva(
  'focus-ring cursor-pointer rounded-xl font-semibold transition-colors disabled:cursor-not-allowed disabled:font-normal disabled:text-muted-foreground disabled:line-through',
  {
    variants: {
      variant: {
        primary:
          'enabled:hover:bg-muted aria-pressed:bg-primary aria-pressed:text-primary-foreground enabled:aria-pressed:hover:bg-primary',
        soft: 'enabled:hover:bg-fill aria-pressed:bg-soft aria-pressed:text-primary',
      },
      size: {
        default: 'px-3 py-2',
        slot: 'min-h-11.5 px-2',
        day: 'min-h-14 px-1 py-1.5',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'default',
    },
  },
);

export interface OptionButtonProps
  extends Omit<React.ComponentProps<'button'>, 'type'>,
    VariantProps<typeof optionButtonVariants> {
  selected?: boolean;
}

export function OptionButton({
  className,
  variant,
  size,
  selected,
  'aria-pressed': ariaPressed,
  ...props
}: OptionButtonProps) {
  return (
    <button
      type="button"
      data-slot="option-button"
      aria-pressed={ariaPressed ?? selected}
      className={cn(optionButtonVariants({ variant, size }), className)}
      {...props}
    />
  );
}
