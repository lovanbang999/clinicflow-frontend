'use client';

import * as React from 'react';
import { EyeIcon, EyeSlashIcon } from '@phosphor-icons/react';
import { cn } from '@/lib/utils';
import { Button } from './button';
import { Input } from './input';

export interface PasswordInputProps extends Omit<React.ComponentProps<typeof Input>, 'type'> {
  showLabel?: string;
  hideLabel?: string;
  toggleTabIndex?: number;
}

/** Core password input with a consistent visibility toggle button. */
export function PasswordInput({
  className,
  showLabel = 'Show password',
  hideLabel = 'Hide password',
  toggleTabIndex,
  ...props
}: PasswordInputProps) {
  const [isVisible, setIsVisible] = React.useState(false);
  const ToggleIcon = isVisible ? EyeSlashIcon : EyeIcon;

  return (
    <div className="relative">
      <Input type={isVisible ? 'text' : 'password'} className={cn('pr-11', className)} {...props} />
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        tabIndex={toggleTabIndex}
        onClick={() => setIsVisible((visible) => !visible)}
        aria-label={isVisible ? hideLabel : showLabel}
        className="absolute top-1/2 right-1.5 -translate-y-1/2 text-muted-foreground hover:text-foreground"
      >
        <ToggleIcon size={18} aria-hidden="true" />
      </Button>
    </div>
  );
}
