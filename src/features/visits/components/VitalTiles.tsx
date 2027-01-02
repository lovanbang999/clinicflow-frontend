'use client';

import { useTranslations } from 'next-intl';
import { useFormat } from '@/hooks/useFormat';
import { cn } from '@/lib/utils';
import type { Vitals } from '@/types';

interface VitalTilesProps {
  vitals: Vitals | null;
  /** From the backend: which of them are unusual for this age. */
  unusual?: readonly (keyof Vitals)[];
  /** Breathing rate, weight and height as well. */
  isFull?: boolean;
  className?: string;
}

/** The numbers a doctor looks at first. Unusual ones are red and say so. */
export function VitalTiles({ vitals, unusual = [], isFull = false, className }: VitalTilesProps) {
  const t = useTranslations('care.vitals');
  const tDesk = useTranslations('doctorDesk');
  const { number } = useFormat();
  const known = vitals ?? {};
  const pressure = known.systolic && known.diastolic ? `${known.systolic}/${known.diastolic}` : null;
  const one = (key: keyof Vitals) => (known[key] ? number(Number(known[key])) : null);

  const tiles: { keys: (keyof Vitals)[]; label: string; value: string | null; unit: string }[] = [
    { keys: ['systolic', 'diastolic'], label: t('bloodPressure'), value: pressure, unit: 'mmHg' },
    { keys: ['heartRate'], label: t('heartRate'), value: one('heartRate'), unit: t('perMinute') },
    { keys: ['temperature'], label: t('temperature'), value: one('temperature'), unit: '°C' },
    { keys: ['spO2'], label: t('spO2'), value: one('spO2'), unit: '%' },
    ...(isFull
      ? (
          [
            {
              keys: ['respiratoryRate'],
              label: t('respiratoryRate'),
              value: one('respiratoryRate'),
              unit: t('perMinute'),
            },
            { keys: ['weightKg'], label: t('weightKg'), value: one('weightKg'), unit: 'kg' },
            { keys: ['heightCm'], label: t('heightCm'), value: one('heightCm'), unit: 'cm' },
          ] as const
        ).map((tile) => ({ ...tile, keys: [...tile.keys] }))
      : []),
  ];

  return (
    <dl className={cn('grid grid-cols-2 gap-2 sm:grid-cols-4', className)}>
      {tiles.map(({ keys, label, value, unit }) => {
        const isUnusual = keys.some((key) => unusual.includes(key));
        return (
          <div key={label} className="rounded-xl bg-muted px-3.5 py-2.5">
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd>
              {value ? (
                <>
                  <span className={cn('text-[19px] font-semibold tracking-[-0.02em]', isUnusual && 'text-destructive')}>
                    {value}
                  </span>{' '}
                  <span className="text-sm text-muted-foreground">{unit}</span>
                  {isUnusual && <span className="ml-1.5 text-sm font-medium text-destructive">{t('unusual')}</span>}
                </>
              ) : (
                <span className="text-muted-foreground">{tDesk('notMeasured')}</span>
              )}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
