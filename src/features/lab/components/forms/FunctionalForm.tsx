'use client';

import { useTranslations } from 'next-intl';
import { UseFormReturn } from 'react-hook-form';
import { BaseFormProps, FunctionalFinding, EcgFinding, SpirometryFinding } from './types';
import {
  WarningCircleIcon,
  CheckIcon,
  ClockIcon,
  ActivityIcon,
  WindIcon,
} from '@phosphor-icons/react';
import { cn } from '@/lib/utils';
import { useResultForm } from '@/features/lab/hooks/useResultForm';
import { parseResultText } from '@/features/lab/utils/parse-result-text';
import { RECORDED } from '@/features/lab/recorded-texts';
import { FormSection } from './shared/FormSection';
import { FormField } from './shared/FormField';
import { UploadCard } from './shared/UploadCard';
import { EcgFields } from './sub-components/functional/EcgFields';
import { SpirometryFields } from './sub-components/functional/SpirometryFields';

export function FunctionalForm({
  order,
  isCompleted,
  initialResultText,
  initialFileUrl,
  initialIsAbnormal,
  initialAbnormalNote,
  onSave,
}: BaseFormProps) {
  const t = useTranslations('technicianWorklist');
  const isSpirometry = order.service?.labFormType === 'SPIROMETRY';
  
  const DEFAULT_ECG: EcgFinding = {
    heartRate: 75,
    prInterval: 160,
    qrsDuration: 80,
    qtcInterval: 420,
    axis: '',
    rhythm: '',
    stSegment: '',
    pWave: '',
    qWave: RECORDED.none,
    description: '',
    conclusion: '',
  };

  const DEFAULT_SPIROMETRY: SpirometryFinding = {
    preBronchodilator: true,
    quality: '',
    fvc: { value: 0, percent: 0 },
    fev1: { value: 0, percent: 0 },
    fev1FvcRatio: 0,
    pef: 0,
    fef2575: 0,
    mvv: 0,
    goldStage: '',
    description: '',
    conclusion: '',
  };

  const {
    form,
    fileUrl,
    isAbnormal,
    setIsAbnormal,
    isUploading,
    handleFileUpload,
    handleFileDelete,
    handleSubmit,
  } = useResultForm<FunctionalFinding>({
    initialData: parseResultText<FunctionalFinding>(
      initialResultText,
      isSpirometry ? DEFAULT_SPIROMETRY : DEFAULT_ECG,
      'description'
    ),
    initialFileUrl,
    initialIsAbnormal,
    initialAbnormalNote,
    onSave,
  });

  return (
    <form id="clinical-result-form" onSubmit={handleSubmit} className="flex flex-col gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header Info */}
      <div className={cn(
        "rounded-2xl p-4 flex items-center gap-4 border",
        isSpirometry ? "bg-soft border-primary/25 text-primary" : "bg-destructive-soft border-destructive/25 text-destructive"
      )}>
        <div className="w-10 h-10 rounded-xl bg-card border border-inherit flex items-center justify-center">
          <ClockIcon size={20} />
        </div>
        <div className="text-sm">
          {isSpirometry ? (
            <>
              {t('forms.general.functionalTypeDescSpirometry')}
            </>
          ) : (
            <>
              {t('forms.general.functionalTypeDesc')}
            </>
          )}
        </div>
      </div>

      <div className="w-full flex flex-col gap-8">
        <div className="w-full space-y-6">
          <FormSection 
            title={t('forms.general.functionalSectionTitle')} 
            accentColor={isSpirometry ? "bg-primary" : "bg-destructive"}
          >
            {isSpirometry ? (
              <SpirometryFields form={form as unknown as UseFormReturn<SpirometryFinding>} disabled={isCompleted} />
            ) : (
              <EcgFields form={form as unknown as UseFormReturn<EcgFinding>} disabled={isCompleted} />
            )}

            <div className="space-y-3 pt-4 border-t border-border">
              <label className="text-xs font-medium text-muted-foreground pl-1">{t('forms.general.functionalNotesLabel')}</label>
              <textarea 
                className="w-full min-h-[100px] bg-surface border border-border rounded-2xl p-4 text-sm font-medium focus:bg-card focus:border-primary outline-none transition-all placeholder:text-muted-foreground"
                placeholder={t('forms.general.functionalPlaceholderDesc')}
                {...form.register('description')}
                disabled={isCompleted}
              />
            </div>
            
            <FormField 
              label={t('forms.general.functionalConclusionLabel')} 
              required 
              error={form.formState.errors.conclusion?.message}
            >
              <input 
                type="text" 
                className={cn(
                  "w-full bg-surface border border-border rounded-xl px-4 py-3 text-sm font-bold focus:bg-card focus:border-primary outline-none transition-all",
                  form.formState.errors.conclusion && "border-destructive/25 bg-destructive-soft"
                )}
                placeholder={t('forms.general.functionalPlaceholderConclusion')}
                {...form.register('conclusion', { required: t('forms.general.functionalRequiredConclusion') })}
                disabled={isCompleted}
              />
            </FormField>
          </FormSection>
        </div>

        <div className="w-full space-y-6">
          <FormSection title={t('forms.general.functionalUploadSectionTitle')} accentColor="bg-avatar">
            <div className="flex flex-col items-center text-center gap-4 pb-4 border-b border-border">
              <div className={cn(
                "w-16 h-16 rounded-2xl flex items-center justify-center",
                isSpirometry ? "bg-soft text-primary" : "bg-destructive-soft text-destructive"
              )}>
                {isSpirometry ? <WindIcon size={32} /> : <ActivityIcon size={32} />}
              </div>
              <div>
                <h3 className="text-sm font-bold text-foreground uppercase tracking-tight">{isSpirometry ? t('forms.general.functionalTitleSpirometry') : t('forms.general.functionalTitleEcg')}</h3>
                <p className="text-xs text-muted-foreground font-medium mt-1 leading-relaxed">{t('forms.general.functionalSubtitle')}</p>
              </div>
            </div>

            <UploadCard 
              onFileSelect={handleFileUpload}
              onFileDelete={handleFileDelete}
              isUploading={isUploading}
              fileUrl={fileUrl}
              label={t('forms.general.functionalUploadLabel')}
              hint="PDF, PNG, JPG (MAX 20MB)"
              accentColor={isSpirometry ? "sky" : "rose"}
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
                  "w-12 h-12 rounded-2xl flex items-center justify-center transition-transform  duration-300 shadow-lg",
                  isAbnormal ? "bg-destructive " : "bg-done "
                )}>
                  {isAbnormal ? <WarningCircleIcon weight="fill" size={24} /> : <CheckIcon size={24} />}
                </div>
                <div>
                  <p className={cn(
                    "text-xs font-medium",
                    isAbnormal ? "text-destructive" : "text-done"
                  )}>
                    {isAbnormal ? t('forms.general.functionalAbnormalStatus') : t('forms.general.functionalNormalStatus')}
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
                  className="w-full bg-card border border-destructive/25 rounded-xl px-4 py-3 text-sm font-bold focus:border-destructive outline-none transition-all shadow-sm"
                  placeholder={t('forms.general.functionalPlaceholderAbnormal')}
                  {...form.register('abnormalNote')}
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
