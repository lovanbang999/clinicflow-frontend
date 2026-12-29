'use client';

import { useTranslations } from 'next-intl';
import { BaseFormProps, EndoscopyFinding } from './types';
import {
  WarningCircleIcon,
  CheckIcon,
  ClockIcon,
} from '@phosphor-icons/react';
import { cn } from '@/lib/utils';
import { useResultForm } from '@/features/lab/hooks/useResultForm';
import { parseResultText } from '@/features/lab/utils/parse-result-text';
import { RECORDED } from '@/features/lab/recorded-texts';
import { useRecordedTexts } from '@/features/lab/hooks/useRecordedTexts';
import { FormSection } from './shared/FormSection';
import { FormSelect } from './shared/FormSelect';
import { FormField } from './shared/FormField';
import { UploadCard } from './shared/UploadCard';
import { EndoscopyAssessment } from './sub-components/endoscopy/EndoscopyAssessment';
import { EndoscopyLesionFields } from './sub-components/endoscopy/EndoscopyLesionFields';
import { EndoscopyTestFields } from './sub-components/endoscopy/EndoscopyTestFields';
import { useEffect } from 'react';

const DEFAULT_FINDINGS: EndoscopyFinding = {
  scopeRange: '',
  preparation: '',
  esophagus: '',
  stomach: '',
  duodenum: '',
  cloTest: 'NOT_DONE',
  biopsy: 'NONE',
  lesionPosition: '',
  lesionSize: '',
  description: '',
  conclusion: '',
  followUpMonths: RECORDED.noFollowUp,
};

export function EndoscopyForm({
  isCompleted,
  initialResultText,
  initialFileUrl,
  initialIsAbnormal,
  initialAbnormalNote,
  onSave,
}: BaseFormProps) {
  const t = useTranslations('technicianWorklist');
  const { options } = useRecordedTexts();
  
  const {
    form,
    fileUrl,
    isAbnormal,
    setIsAbnormal,
    isUploading,
    handleFileUpload,
    handleFileDelete,
    handleSubmit,
  } = useResultForm<EndoscopyFinding>({
    initialData: parseResultText(initialResultText, DEFAULT_FINDINGS, 'description'),
    initialFileUrl,
    initialIsAbnormal,
    initialAbnormalNote,
    onSave,
  });

  // Business logic: if CLO test is positive, mark as abnormal
  const cloTestValue = form.watch('cloTest');
  useEffect(() => {
    if (cloTestValue === 'POSITIVE') {
      setIsAbnormal(true);
    }
  }, [cloTestValue, setIsAbnormal]);

  return (
    <form id="clinical-result-form" onSubmit={handleSubmit} className="flex flex-col gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header Info */}
      <div className="bg-warn-soft border border-warn/25 rounded-2xl p-4 flex items-center gap-4 text-warn">
        <div className="w-10 h-10 rounded-xl bg-card border border-warn/25 flex items-center justify-center text-warn">
          <ClockIcon size={20} />
        </div>
        <div className="text-sm">
          {t('forms.general.endoscopyTypeDesc')}
        </div>
      </div>

      <div className="w-full flex flex-col gap-8">
        <div className="w-full space-y-6">
          <EndoscopyAssessment form={form} disabled={isCompleted} />
          
          <div className="bg-card rounded-2xl border border-border p-8 space-y-4">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-1.5 h-5 bg-warn-soft rounded-full" />
              <h3 className="text-sm font-bold text-foreground uppercase tracking-tight">{t('forms.general.endoscopyDetailTitle')}</h3>
            </div>
            <EndoscopyLesionFields form={form} disabled={isCompleted} />
            <EndoscopyTestFields form={form} disabled={isCompleted} />
          </div>

          <FormSection title={t('forms.general.endoscopySectionTitle')} accentColor="bg-primary">
            <div className="space-y-3">
              <label className="text-xs font-medium text-muted-foreground pl-1">{t('forms.general.endoscopyDescLabel')}</label>
              <textarea 
                className="w-full min-h-[120px] bg-surface border border-border rounded-2xl p-4 text-sm font-medium focus:bg-card focus:border-primary outline-none transition-all placeholder:text-muted-foreground"
                placeholder={t('forms.general.endoscopyPlaceholderDesc')}
                {...form.register('description')}
                disabled={isCompleted}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField 
                label={t('forms.general.endoscopyConclusionLabel')} 
                required 
                error={form.formState.errors.conclusion?.message}
              >
                <FormSelect
                  control={form.control}
                  name="conclusion"
                  disabled={isCompleted}
                  rules={{ required: t('forms.general.endoscopyRequiredConclusion') }}
                  placeholder={t('forms.general.endoscopyPlaceholderConclusion')}
                  options={options('stomachNormal', 'gastritisHpPositive', 'gastritisHpNegative', 'stomachUlcer', 'stomachCancer', 'stomachPolyp')}
                />
              </FormField>
              <div className="space-y-3">
                <label className="text-xs font-medium text-muted-foreground pl-1">{t('forms.general.endoscopyFollowupLabel')}</label>
                <FormSelect
                  control={form.control}
                  name="followUpMonths"
                  disabled={isCompleted}
                  placeholder={t('forms.general.endoscopyPlaceholderFollowup')}
                  options={options('noFollowUp', 'month1', 'month3', 'month6')}
                />
              </div>
            </div>
          </FormSection>
        </div>

        <div className="w-full space-y-6">
          <FormSection title={t('forms.general.uploadSectionTitle')} accentColor="bg-avatar">
            <UploadCard 
              onFileSelect={handleFileUpload}
              onFileDelete={handleFileDelete}
              isUploading={isUploading}
              fileUrl={fileUrl}
              label={t('forms.general.endoscopyUploadLabel')}
              hint="PNG, JPG, MP4 (MAX 50MB)"
              accentColor="orange"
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
                    {isAbnormal ? t('forms.general.endoscopyAbnormalStatus') : t('forms.general.endoscopyNormalStatus')}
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
                <label className="text-xs font-medium text-muted-foreground pl-1">{t('forms.general.endoscopyAbnormalNotes')}</label>
                <input 
                  type="text" 
                  className="w-full bg-surface border border-destructive/25 rounded-xl px-4 py-3 text-sm font-bold focus:bg-card focus:border-destructive outline-none transition-all"
                  placeholder={t('forms.general.endoscopyPlaceholderAbnormalNotes')}
                  {...form.register('abnormalNote' as keyof EndoscopyFinding)}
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
