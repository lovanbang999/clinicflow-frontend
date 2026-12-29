'use client';

import { useTranslations } from 'next-intl';
import { CheckIcon } from '@phosphor-icons/react';
import type { AppMessages } from '@/i18n/messages';
import { cn } from '@/lib/utils';

export type VisitTrackStep = keyof AppMessages['domain']['visitStep'];

interface VisitTrackProps {
  steps: readonly VisitTrackStep[];
  /** The step the patient is at. Null when the visit is over. */
  current: VisitTrackStep | null;
  direction?: 'horizontal' | 'vertical';
  className?: string;
}

/** Where the patient is in the visit: what is done, now, and still to come. */
export function VisitTrack({ steps, current, direction = 'horizontal', className }: VisitTrackProps) {
  const t = useTranslations('domain.visitStep');
  const currentIndex = current === null ? steps.length : steps.indexOf(current);
  const isVertical = direction === 'vertical';

  return (
    <ol className={cn('no-scrollbar flex', isVertical ? 'flex-col' : 'gap-2 overflow-x-auto', className)}>
      {steps.map((step, index) => {
        const isDone = index < currentIndex;
        const isCurrent = index === currentIndex;
        const isLast = index === steps.length - 1;
        return (
          <li
            key={step}
            aria-current={isCurrent ? 'step' : undefined}
            className={cn(
              'relative flex items-center gap-2.5 whitespace-nowrap',
              isVertical ? 'pb-3.5 last:pb-0' : 'not-last:flex-1',
              isDone && 'text-foreground',
              isCurrent && 'font-semibold text-foreground',
              !isDone && !isCurrent && 'text-muted-foreground',
            )}
          >
            <span
              className={cn(
                'grid size-[22px] shrink-0 place-items-center rounded-full border-2',
                isDone && 'border-primary bg-primary text-primary-foreground',
                isCurrent && 'border-primary bg-card',
                !isDone && !isCurrent && 'border-border bg-card',
              )}
            >
              {isDone && <CheckIcon size={13} weight="bold" aria-hidden />}
              {isCurrent && <span className="size-2 rounded-full bg-primary" />}
            </span>
            {t(step)}
            {!isLast && (
              <span
                aria-hidden
                className={cn(
                  isVertical
                    ? 'absolute top-[23px] bottom-0 left-2.5 w-0.5'
                    : 'h-[3px] min-w-2.5 flex-1 rounded-full',
                  isDone ? 'bg-primary' : 'bg-border',
                )}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}
