import { useTranslations } from 'next-intl';
import { UseFormReturn } from 'react-hook-form';
import { SpirometryFinding } from '@/features/lab/components/forms/types';
import { useRecordedTexts } from '@/features/lab/hooks/useRecordedTexts';
import { FormSelect } from '@/features/lab/components/forms/shared/FormSelect';
import { FormField } from '@/features/lab/components/forms/shared/FormField';
import { cn } from '@/lib/utils';

interface SpirometryFieldsProps {
  form: UseFormReturn<SpirometryFinding>;
  disabled?: boolean;
}

export function SpirometryFields({ form, disabled }: SpirometryFieldsProps) {
  const t = useTranslations('technicianWorklist.forms.fields');
  const { options } = useRecordedTexts();
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
      <div className="grid grid-cols-2 gap-4">
        <FormField 
          label="FVC (L)" 
          required 
          error={form.formState.errors.fvc?.value?.message}
        >
          <input 
            type="number" 
            step="0.01" 
            className={cn(
              "w-full bg-surface border border-border rounded-xl px-4 py-3 text-sm font-bold focus:bg-card focus:border-primary outline-none transition-all",
              form.formState.errors.fvc?.value && "border-destructive/25 bg-destructive-soft"
            )}
            {...form.register('fvc.value', { 
              required: t('required'),
              valueAsNumber: true,
              min: { value: 0, message: t('minZero') }
            })} 
            disabled={disabled} 
          />
        </FormField>
        <div className="space-y-2">
          <label className="text-xs font-medium text-muted-foreground pl-1">{t('fvcPercent')}</label>
          <input 
            type="number" 
            className="w-full bg-surface border border-border rounded-xl px-4 py-3 text-sm font-bold focus:bg-card focus:border-primary outline-none transition-all"
            {...form.register('fvc.percent', { valueAsNumber: true })} 
            disabled={disabled} 
          />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-xs font-medium text-muted-foreground pl-1">FEV1 (L)</label>
          <input 
            type="number" 
            step="0.01" 
            className="w-full bg-surface border border-border rounded-xl px-4 py-3 text-sm font-bold focus:bg-card focus:border-primary outline-none transition-all"
            {...form.register('fev1.value', { valueAsNumber: true })} 
            disabled={disabled} 
          />
        </div>
        <div className="space-y-2">
          <label className="text-xs font-medium text-muted-foreground pl-1">{t('fev1Percent')}</label>
          <input 
            type="number" 
            className="w-full bg-surface border border-border rounded-xl px-4 py-3 text-sm font-bold focus:bg-card focus:border-primary outline-none transition-all"
            {...form.register('fev1.percent', { valueAsNumber: true })} 
            disabled={disabled} 
          />
        </div>
      </div>
      <div className="space-y-2">
        <label className="text-xs font-medium text-muted-foreground pl-1">{t('ratio')}</label>
        <input 
          type="number" 
          step="0.01" 
          className="w-full bg-surface border border-border rounded-xl px-4 py-3 text-sm font-bold focus:bg-card focus:border-primary outline-none transition-all"
          {...form.register('fev1FvcRatio', { valueAsNumber: true })} 
          disabled={disabled} 
        />
      </div>
      <FormField 
        label={t('gold')} 
        required 
        error={form.formState.errors.goldStage?.message}
      >
        <FormSelect
          control={form.control}
          name="goldStage"
          disabled={disabled}
          rules={{ required: t('required') }}
          placeholder={t('choose')}
          options={options('normal', 'gold1', 'gold2', 'gold3', 'gold4')}
        />
      </FormField>
    </div>
  );
}
