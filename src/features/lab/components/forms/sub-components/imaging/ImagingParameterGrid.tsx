import { useTranslations } from 'next-intl';
import { UseFormReturn } from 'react-hook-form';
import { ImagingFinding } from '@/features/lab/components/forms/types';
import { useRecordedTexts } from '@/features/lab/hooks/useRecordedTexts';
import { FormSection } from '@/features/lab/components/forms/shared/FormSection';
import { FormSelect } from '@/features/lab/components/forms/shared/FormSelect';
import { FormField } from '@/features/lab/components/forms/shared/FormField';
import { cn } from '@/lib/utils';

interface ImagingParameterGridProps {
  form: UseFormReturn<ImagingFinding>;
  disabled?: boolean;
}

export function ImagingParameterGrid({ form, disabled }: ImagingParameterGridProps) {
  const t = useTranslations('technicianWorklist');
  const { options } = useRecordedTexts();

  return (
    <FormSection title={t('forms.shared.technicalParams')} accentColor="bg-primary">
      <div className="space-y-4">
        <FormField 
          label={t('forms.imaging.technique')} 
          required 
          error={form.formState.errors.technique?.message}
        >
          <FormSelect
            control={form.control}
            name="technique"
            disabled={disabled}
            rules={{ required: t('forms.imaging.requiredTechnique') }}
            placeholder={t('forms.imaging.placeholderTechnique')}
            options={[
              { label: 'PA (Posteroanterior)', value: 'PA (Posteroanterior)' },
              { label: 'AP', value: 'AP' },
              { label: 'Lateral', value: 'Lateral' },
              { label: 'PA + Lateral', value: 'PA + Lateral' },
            ]}
          />
        </FormField>
        <div className="grid grid-cols-2 gap-4">
          <FormField 
            label={t('forms.imaging.kvp')} 
            error={form.formState.errors.kvp?.message}
          >
            <input 
              type="number" 
              className={cn(
                "w-full bg-surface border border-border rounded-xl px-4 py-3 text-sm font-bold focus:bg-card focus:border-primary outline-none transition-all",
                form.formState.errors.kvp && "border-destructive/25 bg-destructive-soft"
              )}
              placeholder="120"
              {...form.register('kvp', { 
                valueAsNumber: true,
                min: { value: 0, message: '>=0' }
              })}
              disabled={disabled}
            />
          </FormField>
          <FormField 
            label={t('forms.imaging.mas')} 
            error={form.formState.errors.mas?.message}
          >
            <input 
              type="number" 
              className={cn(
                "w-full bg-surface border border-border rounded-xl px-4 py-3 text-sm font-bold focus:bg-card focus:border-primary outline-none transition-all",
                form.formState.errors.mas && "border-destructive/25 bg-destructive-soft"
              )}
              placeholder="5"
              {...form.register('mas', { 
                valueAsNumber: true,
                min: { value: 0, message: '>=0' }
              })}
              disabled={disabled}
            />
          </FormField>
        </div>
        <FormField 
          label={t('forms.imaging.quality')} 
          required 
          error={form.formState.errors.quality?.message}
        >
          <FormSelect
            control={form.control}
            name="quality"
            disabled={disabled}
            rules={{ required: t('forms.imaging.requiredQuality') }}
            placeholder={t('forms.imaging.placeholderQuality')}
            options={options('imageGood', 'imageAcceptable', 'imageRedo')}
          />
        </FormField>
      </div>
    </FormSection>
  );
}
