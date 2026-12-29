import { useTranslations } from 'next-intl';
import { UseFormReturn } from 'react-hook-form';
import { EcgFinding } from '@/features/lab/components/forms/types';
import { useRecordedTexts } from '@/features/lab/hooks/useRecordedTexts';
import { FormSelect } from '@/features/lab/components/forms/shared/FormSelect';
import { FormField } from '@/features/lab/components/forms/shared/FormField';
import { cn } from '@/lib/utils';

interface EcgFieldsProps {
  form: UseFormReturn<EcgFinding>;
  disabled?: boolean;
}

export function EcgFields({ form, disabled }: EcgFieldsProps) {
  const t = useTranslations('technicianWorklist.forms.fields');
  const { options } = useRecordedTexts();
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
      <div className="grid grid-cols-2 gap-4">
        <FormField 
          label={t('heartRate')} 
          required 
          error={form.formState.errors.heartRate?.message}
        >
          <input 
            type="number" 
            className={cn(
              "w-full bg-surface border border-border rounded-xl px-4 py-3 text-sm font-bold focus:bg-card focus:border-destructive outline-none transition-all",
              form.formState.errors.heartRate && "border-destructive/25 bg-destructive-soft"
            )} 
            {...form.register('heartRate', { 
              required: t('required'),
              valueAsNumber: true,
              min: { value: 0, message: t('minZero') },
              max: { value: 300, message: t('maxHeartRate') }
            })} 
            disabled={disabled} 
          />
        </FormField>
        <FormField 
          label={t('axis')} 
          required 
          error={form.formState.errors.axis?.message}
        >
          <FormSelect
            control={form.control}
            name="axis"
            disabled={disabled}
            rules={{ required: t('required') }}
            placeholder={t('choose')}
            options={options('axisIntermediate', 'axisLeft', 'axisRight', 'axisUnknown')}
          />
        </FormField>
      </div>
      <div className="grid grid-cols-3 gap-4">
        <FormField label="PR (ms)" error={form.formState.errors.prInterval?.message}>
          <input 
            type="number" 
            className={cn(
              "w-full bg-surface border border-border rounded-xl px-3 py-3 text-sm font-bold focus:bg-card focus:border-destructive outline-none transition-all",
              form.formState.errors.prInterval && "border-destructive/25 bg-destructive-soft"
            )}
            {...form.register('prInterval', { valueAsNumber: true, min: { value: 0, message: t('minZero') } })} 
            disabled={disabled} 
          />
        </FormField>
        <FormField label="QRS (ms)" error={form.formState.errors.qrsDuration?.message}>
          <input 
            type="number" 
            className={cn(
              "w-full bg-surface border border-border rounded-xl px-3 py-3 text-sm font-bold focus:bg-card focus:border-destructive outline-none transition-all",
              form.formState.errors.qrsDuration && "border-destructive/25 bg-destructive-soft"
            )}
            {...form.register('qrsDuration', { valueAsNumber: true, min: { value: 0, message: t('minZero') } })} 
            disabled={disabled} 
          />
        </FormField>
        <FormField label="QTc (ms)" error={form.formState.errors.qtcInterval?.message}>
          <input 
            type="number" 
            className={cn(
              "w-full bg-surface border border-border rounded-xl px-3 py-3 text-sm font-bold focus:bg-card focus:border-destructive outline-none transition-all",
              form.formState.errors.qtcInterval && "border-destructive/25 bg-destructive-soft"
            )}
            {...form.register('qtcInterval', { valueAsNumber: true, min: { value: 0, message: t('minZero') } })} 
            disabled={disabled} 
          />
        </FormField>
      </div>
      <FormField 
        label={t('rhythm')} 
        required 
        error={form.formState.errors.rhythm?.message}
      >
        <FormSelect
          control={form.control}
          name="rhythm"
          disabled={disabled}
          rules={{ required: t('required') }}
          placeholder={t('choose')}
          options={options('sinusRhythm', 'sinusSlow', 'sinusFast', 'atrialFibrillation', 'extrasystole')}
        />
      </FormField>
      <FormField 
        label={t('stSegment')} 
        required 
        error={form.formState.errors.stSegment?.message}
      >
        <FormSelect
          control={form.control}
          name="stSegment"
          disabled={disabled}
          rules={{ required: t('required') }}
          placeholder={t('choose')}
          options={options('normal', 'stRaised', 'stLowered', 'tNegative')}
        />
      </FormField>
    </div>
  );
}
