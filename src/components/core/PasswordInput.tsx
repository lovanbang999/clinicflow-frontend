'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { EyeIcon, EyeSlashIcon } from '@phosphor-icons/react';
import { cn } from '@/lib/utils';
import { Button } from './Button';
import { Icon } from './Icon';
import { Input } from './Input';

export interface PasswordInputProps extends Omit<React.ComponentProps<typeof Input>, 'type'> {
  toggleTabIndex?: number;
}

/** Core password input with a consistent visibility toggle button. */
export function PasswordInput({ className, toggleTabIndex, ...props }: PasswordInputProps) {
  const t = useTranslations('ui.password');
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
        aria-label={t(isVisible ? 'hide' : 'show')}
        className="absolute top-1/2 right-1.5 -translate-y-1/2 text-muted-foreground hover:text-foreground"
      >
        <Icon icon={ToggleIcon} size={18} />
      </Button>
    </div>
  );
}
