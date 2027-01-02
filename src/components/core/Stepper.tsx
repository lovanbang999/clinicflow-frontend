'use client';

import { CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react';
import { cn } from '@/lib/utils';
import { Button } from './Button';
import { Icon } from './Icon';

interface StepperProps {
  onPrevious: () => void;
  onNext: () => void;
  labels: { previous: string; next: string };
  /** What is shown now, between the arrows. */
  children: React.ReactNode;
  className?: string;
}

/** One step back or forward, for days and weeks. */
export function Stepper({ onPrevious, onNext, labels, children, className }: StepperProps) {
  return (
    <span className={cn('flex items-center gap-1', className)}>
      <Button variant="ghost" size="icon" aria-label={labels.previous} onClick={onPrevious}>
        <Icon icon={CaretLeftIcon} size={18} />
      </Button>
      {children}
      <Button variant="ghost" size="icon" aria-label={labels.next} onClick={onNext}>
        <Icon icon={CaretRightIcon} size={18} />
      </Button>
    </span>
  );
}
