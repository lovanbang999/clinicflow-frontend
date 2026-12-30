'use client';

import { useTranslations } from 'next-intl';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  FREQUENCIES,
  officialFrequency,
  ROUTES,
  TIMINGS,
  type FrequencyCode,
  type MedicineUse,
} from '@/features/medical-records/utils/prescription';

/** For when the list does not fit: the doctor types it, and nobody translates it. */
const TYPED = 'TYPED';
const NONE = 'NONE';

interface MedicineUseFieldsProps {
  value: MedicineUse;
  onChange: (use: Partial<MedicineUse>) => void;
  isDisabled?: boolean;
  isMissingFrequency?: boolean;
  isMissingRoute?: boolean;
}

export function MedicineUseFields({
  value,
  onChange,
  isDisabled,
  isMissingFrequency,
  isMissingRoute,
}: MedicineUseFieldsProps) {
  const t = useTranslations('domain.prescription');
  const tp = useTranslations('emr.visit.prescriptionTab');
  const frequency = value.frequencyCode ?? (value.frequency.trim() || isTyping(value) ? TYPED : '');

  const pickFrequency = (code: string) =>
    onChange(
      code === TYPED
        ? { frequencyCode: null, frequency: ' ' }
        : { frequencyCode: code, frequency: officialFrequency(code as FrequencyCode) },
    );

  return (
    <div className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-3">
      <Select
        value={value.routeCode ?? ''}
        onValueChange={(code) => onChange({ routeCode: code === NONE ? null : code })}
        disabled={isDisabled}
      >
        <SelectTrigger size="sm" className="w-full" aria-label={tp('route')} aria-invalid={isMissingRoute}>
          <SelectValue placeholder={tp('route')} />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={NONE}>{tp('notStated')}</SelectItem>
          {ROUTES.map((code) => (
            <SelectItem key={code} value={code}>
              {t(`route.${code}`)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <div className="space-y-2">
        <Select value={frequency} onValueChange={pickFrequency} disabled={isDisabled}>
          <SelectTrigger
            size="sm"
            className="w-full"
            aria-label={tp('frequency')}
            aria-invalid={isMissingFrequency}
          >
            <SelectValue placeholder={tp('frequency')} />
          </SelectTrigger>
          <SelectContent>
            {FREQUENCIES.map((code) => (
              <SelectItem key={code} value={code}>
                {t(`frequency.${code}`)}
              </SelectItem>
            ))}
            <SelectItem value={TYPED}>{tp('typed')}</SelectItem>
          </SelectContent>
        </Select>
        {frequency === TYPED && (
          <Input
            aria-label={tp('freqPlaceholder')}
            placeholder={tp('freqPlaceholder')}
            aria-invalid={isMissingFrequency}
            value={value.frequency.trimStart()}
            onChange={(e) => onChange({ frequency: e.target.value || ' ' })}
            disabled={isDisabled}
          />
        )}
      </div>

      <Select
        value={value.timingCode ?? ''}
        onValueChange={(code) => onChange({ timingCode: code === NONE ? null : code })}
        disabled={isDisabled}
      >
        <SelectTrigger size="sm" className="w-full" aria-label={tp('timing')}>
          <SelectValue placeholder={tp('timing')} />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={NONE}>{tp('notStated')}</SelectItem>
          {TIMINGS.map((code) => (
            <SelectItem key={code} value={code}>
              {t(`timing.${code}`)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

/** A single space marks "typed, but nothing typed yet". Saving asks for the words. */
const isTyping = ({ frequency }: MedicineUse) => frequency === ' ';
