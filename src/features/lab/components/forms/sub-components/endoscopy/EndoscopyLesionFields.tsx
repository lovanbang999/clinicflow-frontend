import { useTranslations } from 'next-intl';
import { UseFormReturn } from 'react-hook-form';
import { EndoscopyFinding } from '@/features/lab/components/forms/types';
import { useRecordedTexts } from '@/features/lab/hooks/useRecordedTexts';
import { FormSelect } from '@/features/lab/components/forms/shared/FormSelect';

interface EndoscopyLesionFieldsProps {
  form: UseFormReturn<EndoscopyFinding>;
  disabled?: boolean;
}

export function EndoscopyLesionFields({ form, disabled }: EndoscopyLesionFieldsProps) {
  const t = useTranslations('technicianWorklist.forms.fields');
  const { options } = useRecordedTexts();
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
      <div className="space-y-3">
        <label className="text-xs font-medium text-muted-foreground pl-1">{t('lesionPlace')}</label>
        <input 
          type="text" 
          className="w-full bg-surface border border-border rounded-xl px-4 py-3 text-sm font-bold focus:bg-card focus:border-warn outline-none transition-all"
          placeholder={t('lesionPlaceExample')}
          {...form.register('lesionPosition')}
          disabled={disabled}
        />
      </div>
      <div className="space-y-3">
        <label className="text-xs font-medium text-muted-foreground pl-1">{t('lesionSize')}</label>
        <input 
          type="text" 
          className="w-full bg-surface border border-border rounded-xl px-4 py-3 text-sm font-bold focus:bg-card focus:border-warn outline-none transition-all"
          placeholder="8"
          {...form.register('lesionSize')}
          disabled={disabled}
        />
      </div>
      <div className="space-y-3">
        <label className="text-xs font-medium text-muted-foreground pl-1">{t('duodenum')}</label>
        <FormSelect
          control={form.control}
          name="duodenum"
          disabled={disabled}
          placeholder={t('choose')}
          options={options('normal', 'duodenalUlcer', 'duodenitis')}
        />
      </div>
    </div>
  );
}
