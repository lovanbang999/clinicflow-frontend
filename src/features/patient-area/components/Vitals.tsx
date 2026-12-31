'use client';

import { useTranslations } from 'next-intl';
import { useFormat } from '@/hooks/useFormat';
import type { MyVitals } from '../api/types';

export function Vitals({ vitals }: { vitals: MyVitals }) {
  const t = useTranslations('portal.vitals');
  const { number } = useFormat();
  const { systolic, diastolic, heartRate, temperature, spO2, weightKg, bmi } = vitals;
  const measured: [label: string, value: string | false, unit: string][] = [
    [t('bloodPressure'), !!systolic && `${systolic}/${diastolic ?? ''}`, 'mmHg'],
    [t('heartRate'), !!heartRate && number(heartRate), t('perMinute')],
    [t('temperature'), !!temperature && number(Number(temperature)), '°C'],
    ['SpO2', !!spO2 && number(spO2), '%'],
    [t('weight'), !!weightKg && number(Number(weightKg)), 'kg'],
    ['BMI', !!bmi && number(Number(bmi)), ''],
  ];
  return (
    <dl className="grid grid-cols-2 gap-x-4 gap-y-3.5">
      {measured.map(
        ([label, value, unit]) =>
          value && (
            <div key={label}>
              <dt className="text-sm text-muted-foreground">{label}</dt>
              <dd>
                <span className="text-[19px] font-bold tracking-[-0.02em]">{value}</span> {unit}
              </dd>
            </div>
          ),
      )}
    </dl>
  );
}
