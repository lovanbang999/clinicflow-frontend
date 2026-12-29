'use client';

import { useTranslations } from 'next-intl';
import { BaseFormProps, EchoFinding } from './types';
import {
  WarningCircleIcon,
  CheckIcon,
  ClockIcon,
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
import { useFieldArray } from 'react-hook-form';

const DEFAULT_FINDINGS: EchoFinding = {
  device: '',
  probe: '',
  organs: [
    { label: RECORDED.liver, finding: '', measurements: '' },
    { label: RECORDED.gallbladder, finding: '', description: '' },
    { label: RECORDED.bileDuct, finding: '', description: '' },
    { label: RECORDED.pancreas, finding: '', description: '' },
    { label: RECORDED.spleen, finding: '', description: '' },
    { label: RECORDED.rightKidney, finding: '', description: '' },
    { label: RECORDED.leftKidney, finding: '', description: '' },
    { label: RECORDED.ascites, finding: '', description: '' },
  ],
  description: '',
  conclusion: '',
};

export function EchoForm({
  isCompleted,
  initialResultText,
  initialFileUrl,
  initialIsAbnormal,
  initialAbnormalNote,
  onSave,
}: BaseFormProps) {
  const t = useTranslations('technicianWorklist');
  const { show } = useRecordedTexts();
  
  const {
    form,
    fileUrl,
    isAbnormal,
    setIsAbnormal,
    isUploading,
    handleFileUpload,
    handleFileDelete,
    handleSubmit,
  } = useResultForm<EchoFinding>({
    initialData: parseResultText(initialResultText, DEFAULT_FINDINGS, 'description'),
    initialFileUrl,
    initialIsAbnormal,
    initialAbnormalNote,
    onSave,
  });

  const { fields } = useFieldArray({
    control: form.control,
    name: "organs"
  });

  return (
    <form id="clinical-result-form" onSubmit={handleSubmit} className="flex flex-col gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header Info */}
      <div className="bg-soft border border-primary/25 rounded-2xl p-4 flex items-center gap-4 text-primary">
        <div className="w-10 h-10 rounded-xl bg-card border border-primary/25 flex items-center justify-center text-primary">
          <ClockIcon size={20} />
        </div>
        <div className="text-sm">
          {t('forms.general.echoTypeDesc')}
        </div>
      </div>

      <div className="w-full flex flex-col gap-8">
        <div className="w-full space-y-6">
          <FormSection title={t('forms.general.echoSectionTitle')} accentColor="bg-primary">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
              {fields.map((field, idx) => {
                const organ = form.getValues(`organs.${idx}.label`);
                const isMeasured = organ === RECORDED.liver || organ === RECORDED.spleen;
                return (
                  <FormField 
                    key={field.id} 
                    label={show(organ)}
                    required 
                    error={form.formState.errors.organs?.[idx]?.finding?.message}
                  >
                    <div className="flex flex-col gap-2">
                      <input 
                        type="text" 
                        className={cn(
                          "w-full bg-surface border border-border rounded-xl px-4 py-3 text-sm font-bold focus:bg-card focus:border-primary outline-none transition-all",
                          form.formState.errors.organs?.[idx]?.finding && "border-destructive/25 bg-destructive-soft"
                        )}
                        placeholder={t('forms.general.placeholderFinding')}
                        {...form.register(`organs.${idx}.finding`, { required: t('forms.general.requiredFinding') })}
                        disabled={isCompleted}
                      />
                      {isMeasured && (
                        <input 
                          type="text" 
                          className="w-full bg-surface/50 border border-border rounded-xl px-4 py-2 text-xs font-medium focus:bg-card focus:border-primary outline-none transition-all"
                          placeholder={t('forms.general.placeholderMore')}
                          {...form.register(`organs.${idx}.measurements`)}
                          disabled={isCompleted}
                        />
                      )}
                    </div>
                  </FormField>
                );
              })}
            </div>

            <div className="space-y-3 pt-4 border-t border-border">
              <label className="text-xs font-medium text-muted-foreground pl-1">{t('forms.general.notesLabel')}</label>
              <textarea 
                className="w-full min-h-[120px] bg-surface border border-border rounded-2xl p-4 text-sm font-medium focus:bg-card focus:border-primary outline-none transition-all placeholder:text-muted-foreground"
                placeholder={t('forms.general.placeholderDesc')}
                {...form.register('description')}
                disabled={isCompleted}
              />
            </div>

            <FormField 
              label={t('forms.general.conclusionLabel')} 
              required 
              error={form.formState.errors.conclusion?.message}
            >
              <input 
                type="text" 
                className={cn(
                  "w-full bg-surface border border-border rounded-xl px-4 py-3 text-sm font-bold focus:bg-card focus:border-primary outline-none transition-all",
                  form.formState.errors.conclusion && "border-destructive/25 bg-destructive-soft"
                )}
                placeholder={t('forms.general.placeholderConclusion')}
                {...form.register('conclusion', { required: t('forms.general.requiredConclusion') })}
                disabled={isCompleted}
              />
            </FormField>
          </FormSection>
        </div>

        <div className="w-full space-y-6">
          <FormSection title={t('forms.general.sectionUpload')} accentColor="bg-avatar">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField 
                label={t('forms.general.deviceLabel')} 
                required 
                error={form.formState.errors.device?.message}
              >
                <FormSelect
                  control={form.control}
                  name="device"
                  disabled={isCompleted}
                  rules={{ required: t('forms.general.requiredDevice') }}
                  placeholder={t('forms.general.placeholderDevice')}
                  options={[
                    { label: 'GE Voluson E10', value: 'GE Voluson E10' },
                    { label: 'Samsung HS70A', value: 'Samsung HS70A' },
                    { label: 'Philips Epiq Elite', value: 'Philips Epiq Elite' },
                  ]}
                />
              </FormField>

              <FormField 
                label={t('forms.general.probeLabel')} 
                required 
                error={form.formState.errors.probe?.message}
              >
                <FormSelect
                  control={form.control}
                  name="probe"
                  disabled={isCompleted}
                  rules={{ required: t('forms.general.requiredProbe') }}
                  placeholder={t('forms.general.placeholderProbe')}
                  options={[
                    { label: 'Convex C1-5', value: 'Convex C1-5' },
                    { label: 'Linear L4-12', value: 'Linear L4-12' },
                    { label: 'Endocavity E3-10', value: 'Endocavity E3-10' },
                  ]}
                />
              </FormField>
            </div>

            <UploadCard 
              onFileSelect={handleFileUpload}
              onFileDelete={handleFileDelete}
              isUploading={isUploading}
              fileUrl={fileUrl}
              label={t('forms.general.uploadLabel')}
              hint="PNG, JPG, MP4 (MAX 50MB)"
              accentColor="teal"
              disabled={isCompleted}
            />

            <div 
              className={cn(
                "p-6 rounded-2xl border flex items-center justify-between transition-all group",
                isAbnormal 
                  ? "bg-destructive-soft border-destructive/25 shadow-sm " 
                  : "bg-done-soft border-done/25 shadow-sm "
              )}
              onClick={() => !isCompleted && setIsAbnormal(!isAbnormal)}
            >
              <div className="flex items-center gap-4">
                <div className={cn(
                  "w-12 h-12 rounded-2xl flex items-center justify-center transition-transform  duration-300",
                  isAbnormal ? "bg-destructive text-card shadow-lg " : "bg-done text-card shadow-lg "
                )}>
                  {isAbnormal ? <WarningCircleIcon weight="fill" size={24} /> : <CheckIcon size={24} />}
                </div>
                <div>
                  <p className={cn(
                    "text-xs font-medium",
                    isAbnormal ? "text-destructive" : "text-done"
                  )}>
                    {isAbnormal ? t('forms.general.abnormalStatus') : t('forms.general.normalStatus')}
                  </p>
                  <p className={cn(
                    "text-xs font-medium opacity-80 mt-0.5",
                    isAbnormal ? "text-destructive" : "text-done"
                  )}>
                    {isAbnormal ? t('forms.general.abnormalToggleNormal') : t('forms.general.abnormalToggleAbnormal')}
                  </p>
                </div>
              </div>

              {/* Professional Switch UI */}
              <div className="flex items-center">
                <div className={cn(
                  "w-14 h-8 rounded-full relative transition-all duration-300 flex items-center px-1",
                  isAbnormal ? "bg-destructive" : "bg-fill-strong"
                )}>
                  <div className={cn(
                    "w-6 h-6 bg-card rounded-full shadow-md transition-all duration-300 transform",
                    isAbnormal ? "translate-x-6" : "translate-x-0"
                  )} />
                </div>
              </div>
            </div>

            {isAbnormal && (
              <div className="space-y-3 animate-in fade-in slide-in-from-top-2">
                <label className="text-xs font-medium text-muted-foreground pl-1">{t('forms.general.clinicalNotes')}</label>
                <input 
                  type="text" 
                  className="w-full bg-surface border border-destructive/25 rounded-xl px-4 py-3 text-sm font-bold focus:bg-card focus:border-destructive outline-none transition-all"
                  placeholder={t('forms.general.placeholderNotes')}
                  {...form.register('abnormalNote' as keyof EchoFinding)}
                  disabled={isCompleted}
                />
              </div>
            )}
          </FormSection>

        </div>
      </div>
    </form>
  );
}
