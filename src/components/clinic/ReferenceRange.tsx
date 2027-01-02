'use client';

import { useTranslations } from 'next-intl';
import { ArrowDownIcon, ArrowUpIcon } from '@phosphor-icons/react';
import { Icon } from '@/components/core/Icon';
import { useFormat } from '@/hooks/useFormat';
import { cn } from '@/lib/utils';

interface ReferenceRangeProps {
  name: string;
  value: number;
  unit?: string;
  low?: number;
  high?: number;
  className?: string;
}

/** One measured value and whether it is outside the range. Says so in words, not only in red. */
export function ReferenceRange({ name, value, unit, low, high, className }: ReferenceRangeProps) {
  const t = useTranslations('domain.reference');
  const { number } = useFormat();
  const isHigh = high !== undefined && value > high;
  const isLow = low !== undefined && value < low;

  const range =
    low !== undefined && high !== undefined
      ? t('range', { low: number(low), high: number(high) })
      : high !== undefined
        ? t('atMost', { high: number(high) })
        : low !== undefined
          ? t('atLeast', { low: number(low) })
          : null;

  return (
    <div className={cn('flex items-center justify-between gap-3.5 py-2', className)}>
      <div className="min-w-0">
        <p>{name}</p>
        {range && (
          <p className="text-xs text-muted-foreground">
            {range} {unit}
          </p>
        )}
      </div>
      <p className={cn('whitespace-nowrap text-right', (isHigh || isLow) && 'text-destructive')}>
        <span className="text-[17px] font-semibold">{number(value)}</span> {unit}
        {(isHigh || isLow) && (
          <span className="flex items-center justify-end gap-1 text-xs font-semibold">
            <Icon icon={isHigh ? ArrowUpIcon : ArrowDownIcon} size={13} />
            {t(isHigh ? 'high' : 'low')}
          </span>
        )}
      </p>
    </div>
  );
}
