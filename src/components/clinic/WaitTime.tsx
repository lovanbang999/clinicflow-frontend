'use client';

import { useTranslations } from 'next-intl';
import { cn } from '@/lib/utils';

/** From here the bar turns yellow. */
export const WAIT_NEAR_MINUTES = 18;
/** After this the bar turns red. */
export const WAIT_LATE_MINUTES = 25;
const FULL_BAR_MINUTES = 40;

export type WaitLevel = 'ok' | 'near' | 'late';

export function waitLevel(minutes: number): WaitLevel {
  if (minutes > WAIT_LATE_MINUTES) return 'late';
  return minutes >= WAIT_NEAR_MINUTES ? 'near' : 'ok';
}

const BAR: Record<WaitLevel, string> = { ok: 'bg-wait-ok', near: 'bg-wait-near', late: 'bg-wait-late' };

export function WaitTime({ minutes, className }: { minutes: number; className?: string }) {
  const t = useTranslations('domain.wait');
  const count = Math.max(0, Math.floor(minutes));
  const level = waitLevel(count);

  return (
    <span
      className={cn(
        'inline-grid grid-cols-[auto_60px] items-center gap-2 whitespace-nowrap',
        level === 'late' && 'font-semibold text-destructive',
        className,
      )}
    >
      <span>
        {t('minutes', { count })}
        {level !== 'ok' && <span className="sr-only">, {t(level)}</span>}
      </span>
      <span aria-hidden className="h-1.5 overflow-hidden rounded-full bg-fill">
        <span
          className={cn('block h-full rounded-full', BAR[level])}
          style={{ width: `${Math.min(100, (count / FULL_BAR_MINUTES) * 100)}%` }}
        />
      </span>
    </span>
  );
}
