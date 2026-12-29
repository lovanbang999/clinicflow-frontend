import { useTranslations } from 'next-intl';
import { UseFormReturn } from 'react-hook-form';
import { EndoscopyFinding } from '@/features/lab/components/forms/types';
import { FormSection } from '@/features/lab/components/forms/shared/FormSection';
import { useRecordedTexts } from '@/features/lab/hooks/useRecordedTexts';
import { FormSelect } from '@/features/lab/components/forms/shared/FormSelect';
import { FormField } from '@/features/lab/components/forms/shared/FormField';

interface EndoscopyAssessmentProps {
  form: UseFormReturn<EndoscopyFinding>;
  disabled?: boolean;
}

export function EndoscopyAssessment({ form, disabled }: EndoscopyAssessmentProps) {
  const t = useTranslations('technicianWorklist.forms.fields');
  const { options } = useRecordedTexts();
  return (
    <FormSection title={t('endoscopyTitle')} accentColor="bg-warn">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <FormField 
          label={t('scope')} 
          required 
          error={form.formState.errors.scopeRange?.message}
        >
          <FormSelect
            control={form.control}
            name="scopeRange"
            disabled={disabled}
            rules={{ required: t('required') }}
            placeholder={t('choose')}
            options={options('egd', 'stomachOnly', 'colonoscopy')}
          />
        </FormField>
        <FormField 
          label={t('preparation')} 
          required 
          error={form.formState.errors.preparation?.message}
        >
          <FormSelect
            control={form.control}
            name="preparation"
            disabled={disabled}
            rules={{ required: t('required') }}
            placeholder={t('choose')}
            options={options('prepGood', 'prepFair', 'prepPoor')}
          />
        </FormField>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <FormField 
          label={t('oesophagus')} 
          required 
          error={form.formState.errors.esophagus?.message}
        >
          <FormSelect
            control={form.control}
            name="esophagus"
            disabled={disabled}
            rules={{ required: t('required') }}
            placeholder={t('choose')}
            options={options('normal', 'reflux', 'barrett', 'oesophagusNarrow')}
          />
        </FormField>
        <FormField 
          label={t('stomach')} 
          required 
          error={form.formState.errors.stomach?.message}
        >
          <FormSelect
            control={form.control}
            name="stomach"
            disabled={disabled}
            rules={{ required: t('required') }}
            placeholder={t('choose')}
            options={options('normal', 'congestion', 'stomachUlcer', 'atrophy', 'polyp', 'bleeding')}
          />
        </FormField>
      </div>
    </FormSection>
  );
}
