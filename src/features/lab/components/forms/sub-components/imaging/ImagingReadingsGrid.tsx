import { useTranslations } from 'next-intl';
import { UseFormReturn, useFieldArray } from 'react-hook-form';
import { ImagingFinding } from '@/features/lab/components/forms/types';
import { FormSection } from '@/features/lab/components/forms/shared/FormSection';
import { FormSelect } from '@/features/lab/components/forms/shared/FormSelect';
import { FormField } from '@/features/lab/components/forms/shared/FormField';
import { cn } from '@/lib/utils';
import { useRecordedTexts } from '@/features/lab/hooks/useRecordedTexts';
import { RECORDED, type RecordedKey } from '@/features/lab/recorded-texts';

const FINDINGS: Record<string, RecordedKey[]> = {
  [RECORDED.lungs]: ['lungClear', 'lungRight', 'lungLeft', 'emphysema'],
  [RECORDED.pleura]: ['normal', 'effusionRight', 'effusionLeft', 'pleuraThick'],
  [RECORDED.heartShadow]: ['ctrNormal', 'ctrBorderline', 'ctrLarge'],
  [RECORDED.mediastinum]: ['normal'],
  [RECORDED.diaphragm]: ['normal'],
  [RECORDED.bones]: ['normal'],
};

interface ImagingReadingsGridProps {
  form: UseFormReturn<ImagingFinding>;
  disabled?: boolean;
}

export function ImagingReadingsGrid({ form, disabled }: ImagingReadingsGridProps) {
  const t = useTranslations('technicianWorklist');
  const { show, options } = useRecordedTexts();
  const { control } = form;
  const { fields } = useFieldArray({
    control,
    name: "readings"
  });

  return (
    <FormSection title={t('forms.imaging.readingsSectionTitle')} accentColor="bg-primary">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
        {fields.map((field, idx) => {
          const part = form.getValues(`readings.${idx}.label`);
          return (
            <FormField 
              key={field.id}
              label={show(part)}
              required 
              error={form.formState.errors.readings?.[idx]?.finding?.message}
            >
              <FormSelect
                control={form.control}
                name={`readings.${idx}.finding`}
                disabled={disabled}
                rules={{ required: t('forms.imaging.requiredFinding') }}
                placeholder={t('forms.imaging.placeholderFinding')}
                options={options(...(FINDINGS[part] ?? []), 'otherAbnormal')}
              />
            </FormField>
          );
        })}
      </div>

      <FormField 
        label={t('forms.imaging.notesLabel')} 
        required 
        error={form.formState.errors.conclusion?.message}
        className="pt-4"
      >
        <textarea 
          className={cn(
            "w-full min-h-[120px] bg-surface border border-border rounded-2xl p-4 text-sm font-medium focus:bg-card focus:border-primary outline-none transition-all placeholder:text-muted-foreground",
            form.formState.errors.conclusion && "border-destructive/25 bg-destructive-soft"
          )}
          placeholder={t('forms.imaging.placeholderDesc')}
          {...form.register('conclusion', { required: t('forms.imaging.requiredConclusion') })}
          disabled={disabled}
        />
      </FormField>
    </FormSection>
  );
}
