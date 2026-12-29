import { useCallback } from 'react';
import { useTranslations } from 'next-intl';
import type {
  FrequencyCode,
  MedicineUse,
  RouteCode,
  TimingCode,
} from '@/features/medical-records/utils/prescription';

/**
 * "By mouth, 1 tablet, twice a day, after meals". Only what was chosen from a
 * list is in the language on screen. What a doctor typed is never translated.
 */
export function useMedicineUse() {
  const t = useTranslations('domain.prescription');

  return useCallback(
    ({ dosage, frequency, routeCode, frequencyCode, timingCode }: MedicineUse) =>
      [
        routeCode && t(`route.${routeCode as RouteCode}`),
        dosage,
        frequencyCode ? t(`frequency.${frequencyCode as FrequencyCode}`) : frequency,
        timingCode && t(`timing.${timingCode as TimingCode}`),
      ]
        .filter(Boolean)
        .join(', '),
    [t],
  );
}
