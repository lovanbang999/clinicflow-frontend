'use client';

import * as React from 'react';
import { type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';
import { optionButtonVariants } from './styles';

/** Picks one thing and shows that it is chosen, for a day or a time in a popover. */
export interface OptionButtonProps
  extends Omit<React.ComponentProps<'button'>, 'type'>, VariantProps<typeof optionButtonVariants> {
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
