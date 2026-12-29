'use client';

import { useTranslations } from 'next-intl';
import { BaseFormProps, LabFindings } from './types';
import {
  WarningCircleIcon,
  ClockIcon,
  CheckCircleIcon, HourglassIcon,
} from '@phosphor-icons/react';
import { cn } from '@/lib/utils';
import { useResultForm } from '@/features/lab/hooks/useResultForm';
import { parseResultText } from '@/features/lab/utils/parse-result-text';
import { useRecordedTexts } from '@/features/lab/hooks/useRecordedTexts';
import { RECORDED } from '@/features/lab/recorded-texts';
import { FormSection } from './shared/FormSection';
import { FormSelect } from './shared/FormSelect';
import { FormField } from './shared/FormField';
import { UploadCard } from './shared/UploadCard';
import { useFieldArray, useWatch } from 'react-hook-form';
import { useEffect, useMemo } from 'react';
import { evaluateValue } from '@/features/lab/utils/evaluate-value';

const LAB_TEST_CONFIG = [
  { name: RECORDED.wbc, unit: '×10³/µL', male: '4.0 – 10.0', female: '4.0 – 10.0', step: '0.1' },
  { name: RECORDED.rbc, unit: '×10⁶/µL', male: '4.2 – 5.8', female: '3.8 – 5.0', step: '0.01' },
  { name: RECORDED.hgb, unit: 'g/dL', male: '13.0 – 17.5', female: '12.0 – 15.0', step: '0.1' },
  { name: 'HCT (Hematocrit)', unit: '%', male: '40 – 50', female: '35 – 45', step: '0.1' },
  { name: RECORDED.plt, unit: '×10³/µL', male: '150 – 400', female: '150 – 400', step: '1' },
  { name: 'MCV', unit: 'fL', male: '80 – 100', female: '80 – 100', step: '1' },
  { name: 'MCH', unit: 'pg', male: '27 – 32', female: '27 – 32', step: '0.1' },
  { name: 'Neutrophil %', unit: '%', male: '40 – 74', female: '40 – 74', step: '1' },
  { name: 'Lymphocyte %', unit: '%', male: '25 – 45', female: '25 – 45', step: '1' },
  { name: 'Monocyte %', unit: '%', male: '3 – 9', female: '3 – 9', step: '1' },
];

const getDefaultFindings = (gender: string = 'FEMALE'): LabFindings => {
  const isFemale = gender === 'FEMALE';
  return {
    results: LAB_TEST_CONFIG.map(config => ({
      name: config.name,
      unit: config.unit,
      value: '',
      reference: isFemale ? config.female : config.male,
    })),
    isAbnormal: false,
  };
};

export function TableLabForm({
  isCompleted,
  initialResultText,
  initialFileUrl,
  initialIsAbnormal,
  initialAbnormalNote,
  onSave,
  order,
}: BaseFormProps) {
  const t = useTranslations('technicianWorklist');
  const { show } = useRecordedTexts();
  const gender = order.patientProfile?.gender || 'FEMALE';
  const genderLabel = gender === 'MALE' ? t('forms.general.male') : t('forms.general.female');
  
  const {
    form,
    fileUrl,
    isAbnormal,
    setIsAbnormal,
    isUploading,
    handleFileUpload,
    handleFileDelete,
    handleSubmit,
    form: { formState: { errors } },
  } = useResultForm<LabFindings>({
    initialData: parseResultText(initialResultText, getDefaultFindings(gender), 'generalComment'),
    initialFileUrl,
    initialIsAbnormal,
    initialAbnormalNote,
    onSave,
  });

  const { fields } = useFieldArray({
    control: form.control,
    name: "results"
  });

  // Watch for changes to update global isAbnormal status and trigger re-renders
  const watchedResults = useWatch({
    control: form.control,
    name: 'results',
  });

  const results = useMemo(() => watchedResults || [], [watchedResults]);
  const hasValues = results.some(r => r.value !== '');
  // Nothing entered yet is not the same as a normal result
  const isPending = !hasValues && !isAbnormal;

  useEffect(() => {
    // Nothing typed in the table, so keep the saved status.
    const anyAbnormal = !hasValues ? initialIsAbnormal : results.some(r => {
      const evaluation = evaluateValue(r.value, r.reference);
      return evaluation === 'high' || evaluation === 'low';
    });
    
    if (anyAbnormal !== isAbnormal) {
      setIsAbnormal(anyAbnormal);
    }
  }, [results, hasValues, isAbnormal, initialIsAbnormal, setIsAbnormal]);

  return (
    <form id="clinical-result-form" onSubmit={handleSubmit} className="flex flex-col gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header Info */}
      <div className="bg-done-soft border border-done/25 rounded-2xl p-4 flex items-center gap-4 text-done">
        <div className="w-10 h-10 rounded-xl bg-card border border-done/25 flex items-center justify-center text-done">
          <ClockIcon size={20} />
        </div>
        <div className="text-sm">
          {t('forms.general.tableLabTypeDesc')}
        </div>
      </div>

      <div className="w-full flex flex-col gap-8">
        <div className="w-full space-y-6">
          <div className="bg-card rounded-2xl border border-border overflow-hidden shadow-sm">
            <div className="bg-surface/50 border-b border-border px-6 py-4 flex items-center gap-3">
              <div className="w-1.5 h-5 bg-primary rounded-full" />
              <h3 className="text-sm font-bold text-foreground uppercase tracking-tight">{t('forms.general.tableLabSectionTitle')}</h3>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-surface text-xs font-medium text-muted-foreground text-left">
                    <th className="px-6 py-4">{t('forms.general.tableLabHeaderIndex')}</th>
                    <th className="px-6 py-4 w-32">{t('forms.general.tableLabHeaderValue')}</th>
                    <th className="px-6 py-4 w-24">{t('forms.general.tableLabHeaderUnit')}</th>
                    <th className="px-6 py-4">{t('forms.general.tableLabHeaderRange', { gender: genderLabel })}</th>
                    <th className="px-6 py-4 w-32">{t('forms.general.tableLabHeaderEvaluation')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {fields.map((field, i) => {
                    const row = results[i] || field;
                    const value = row.value ?? '';
                    const reference = row.reference ?? '';
                    const evaluation = evaluateValue(value, reference);
                    const step = LAB_TEST_CONFIG[i]?.step || '0.1';
                    
                    const hasError = !!errors.results?.[i]?.value;
                    
                    return (
                      <tr key={field.id} className="hover:bg-surface/50 transition-colors">
                        <td className="px-6 py-4 text-sm font-semibold text-muted-ink">{show(row.name)}</td>
                        <td className="px-6 py-4">
                          <input
                            type="number"
                            step={step}
                            disabled={isCompleted}
                            {...form.register(`results.${i}.value`, {
                              required: t('forms.general.tableLabRequiredValue'),
                              validate: (v) => parseFloat(String(v)) > 0 || t('forms.general.tableLabInvalidValue')
                            })}
                            className={cn(
                              "w-full px-3 py-2 text-sm font-bold rounded-lg border transition-all duration-200 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-auto [&::-webkit-inner-spin-button]:appearance-auto scroll-mt-28",
                              hasError 
                                ? "bg-destructive-soft border-destructive text-destructive focus:border-destructive focus:ring-destructive/25 placeholder:text-primary-foreground shadow-float"
                                : evaluation === 'high' ? "bg-warn-soft border-warn/25 text-warn" :
                                  evaluation === 'low' ? "bg-destructive-soft border-destructive/25 text-destructive" :
                                  evaluation === 'normal' ? "bg-done-soft border-done/25 text-done" :
                                  "bg-surface border-border text-foreground focus:bg-card focus:border-primary focus:ring-4 focus:ring-primary/25"
                            )}
                            placeholder="0.0"
                          />
                        </td>
                        <td className="px-6 py-4 text-xs font-medium text-muted-foreground">{results[i].unit}</td>
                        <td className="px-6 py-4 text-xs font-medium text-muted-foreground font-mono">{results[i].reference}</td>
                        <td className="px-6 py-4">
                          {evaluation && (
                            <div className={cn(
                              "inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-medium",
                              evaluation === 'high' ? "bg-warn-soft text-warn" :
                              evaluation === 'low' ? "bg-destructive-soft text-destructive" :
                              "bg-done-soft text-done"
                            )}>
                              {evaluation === 'high' 
                                ? t('forms.general.tableLabEvaluationHigh') 
                                : evaluation === 'low' 
                                  ? t('forms.general.tableLabEvaluationLow') 
                                  : t('forms.general.tableLabEvaluationNormal')}
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <FormSection title={t('forms.general.tableLabSectionComment')} accentColor="bg-primary">
            <textarea
              disabled={isCompleted}
              {...form.register('generalComment')}
              className="w-full min-h-[100px] bg-surface border border-border rounded-2xl p-4 text-sm font-medium focus:bg-card focus:border-primary outline-none transition-all placeholder:text-muted-foreground"
              placeholder={t('forms.general.tableLabPlaceholderComment')}
            />
          </FormSection>
        </div>

        <div className="w-full space-y-6">
          <FormSection title={t('forms.general.tableLabSectionUpload')} accentColor="bg-avatar">
            <div className="space-y-4 pb-4 border-b border-border">
              <FormField 
                label={t('forms.general.tableLabDeviceLabel')} 
                required 
                error={errors.device?.message}
              >
                <FormSelect
                  control={form.control}
                  name="device"
                  disabled={isCompleted}
                  placeholder={t('forms.general.tableLabPlaceholderDevice')}
                  rules={{ required: t('forms.general.tableLabRequiredDevice') }}
                  options={[
                    { label: 'Sysmex XN-550', value: 'Sysmex XN-550' },
                    { label: 'Abbott Alinity hq', value: 'Abbott Alinity hq' },
                    { label: 'Beckman Coulter', value: 'Beckman Coulter' },
                  ]}
                />
              </FormField>
            </div>

            <UploadCard 
              onFileSelect={handleFileUpload}
              onFileDelete={handleFileDelete}
              isUploading={isUploading}
              fileUrl={fileUrl}
              label={t('forms.general.tableLabUploadLabel')}
              hint="PDF, CSV, HL7 (MAX 10MB)"
              accentColor="blue"
              disabled={isCompleted}
            />

            <div className={cn(
              "p-6 rounded-2xl border flex items-center justify-between transition-all group shadow-sm",
              isAbnormal 
                ? "bg-destructive-soft border-destructive/25" 
                : isPending
                  ? "bg-surface border-border"
                  : "bg-done-soft border-done/25"
            )}>
              <div className="flex items-center gap-4">
                <div className={cn(
                  "w-12 h-12 rounded-2xl flex items-center justify-center transition-transform  duration-300 shadow-sm",
                  isAbnormal ? "bg-destructive text-card " : isPending ? "bg-fill-strong text-muted-ink" : "bg-done text-card "
                )}>
                  {isAbnormal ? <WarningCircleIcon weight="fill" size={24} /> : isPending ? <HourglassIcon size={24} /> : <CheckCircleIcon weight="fill" size={24} />}
                </div>
                <div className="flex-1">
                  <p className={cn(
                    "text-xs font-medium",
                    isAbnormal ? "text-destructive" : isPending ? "text-muted-ink" : "text-done"
                  )}>
                    {isAbnormal ? t('forms.general.tableLabSystemAbnormal') : isPending ? t('forms.general.tableLabSystemPending') : t('forms.general.tableLabSystemNormal')}
                  </p>
                  <p className={cn(
                    "text-xs font-medium opacity-80 mt-0.5",
                    isAbnormal ? "text-destructive" : isPending ? "text-muted-ink" : "text-done"
                  )}>
                    {isAbnormal ? t('forms.general.tableLabSystemAbnormalHint') : isPending ? t('forms.general.tableLabSystemPendingHint') : t('forms.general.tableLabSystemNormalHint')}
                  </p>
                </div>
              </div>

              {/* Automated Toggle UI (Read Only for Lab) */}
              <div className="flex items-center opacity-60 backdrop-grayscale-[0.5]">
                <div className={cn(
                  "w-14 h-8 rounded-full relative transition-all duration-300 flex items-center px-1 shadow-inner",
                  isAbnormal ? "bg-destructive" : "bg-fill-strong"
                )}>
                  <div className={cn(
                    "w-6 h-6 bg-card rounded-full shadow-md transition-all duration-300 transform",
                    isAbnormal ? "translate-x-6" : "translate-x-0"
                  )} />
                </div>
              </div>
            </div>
          </FormSection>
        </div>
      </div>
    </form>
  );
}
