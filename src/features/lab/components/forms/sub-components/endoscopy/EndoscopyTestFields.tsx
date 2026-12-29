import { useTranslations } from 'next-intl';
import { UseFormReturn } from 'react-hook-form';
import { EndoscopyFinding } from '@/features/lab/components/forms/types';
import { useRecordedTexts } from '@/features/lab/hooks/useRecordedTexts';
import { FormSelect } from '@/features/lab/components/forms/shared/FormSelect';

interface EndoscopyTestFieldsProps {
  form: UseFormReturn<EndoscopyFinding>;
  disabled?: boolean;
}

export function EndoscopyTestFields({ form, disabled }: EndoscopyTestFieldsProps) {
  const t = useTranslations('technicianWorklist.forms.fields');
  const { options } = useRecordedTexts();
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
      <div className="space-y-3">
        <label className="text-xs font-medium text-muted-foreground pl-1">{t('cloTest')}</label>
        <FormSelect
          control={form.control}
          name="cloTest"
          disabled={disabled}
          placeholder={t('choose')}
          options={options('testNotDone', 'testNegative', 'testPositive')}
        />
      </div>
      <div className="space-y-3">
        <label className="text-xs font-medium text-muted-foreground pl-1">{t('biopsy')}</label>
        <FormSelect
          control={form.control}
          name="biopsy"
          disabled={disabled}
          placeholder={t('choose')}
          options={options('biopsyNone', 'biopsyDone')}
        />
      </div>
    </div>
  );
}
