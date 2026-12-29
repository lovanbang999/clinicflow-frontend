'use client';

import { useTranslations } from 'next-intl';
import { BaseFormProps, ImagingFinding } from './types';
import {
  WarningCircleIcon,
  CheckIcon,
  ClockIcon,
  MonitorIcon,
} from '@phosphor-icons/react';
import { useResultForm } from '@/features/lab/hooks/useResultForm';
import { parseResultText } from '@/features/lab/utils/parse-result-text';
import { RECORDED } from '@/features/lab/recorded-texts';
import { FormSection } from './shared/FormSection';
import { UploadCard } from './shared/UploadCard';
import { ImagingParameterGrid } from './sub-components/imaging/ImagingParameterGrid';
import { ImagingReadingsGrid } from './sub-components/imaging/ImagingReadingsGrid';
import { cn } from '@/lib/utils';

const DEFAULT_FINDINGS: ImagingFinding = {
  technique: '',
  quality: '',
  kvp: 120,
  mas: 5,
  readings: [
    { label: RECORDED.lungs, finding: '', description: '' },
    { label: RECORDED.pleura, finding: '', description: '' },
    { label: RECORDED.heartShadow, finding: '', description: '' },
    { label: RECORDED.mediastinum, finding: '', description: '' },
    { label: RECORDED.diaphragm, finding: '', description: '' },
    { label: RECORDED.bones, finding: '', description: '' },
  ],
  conclusion: '',
};

export function ImagingForm({
  isCompleted,
  initialResultText,
  initialFileUrl,
  initialIsAbnormal,
  initialAbnormalNote,
  onSave,
}: BaseFormProps) {
  const t = useTranslations('technicianWorklist');
  
  const {
    form,
    fileUrl,
    isAbnormal,
    setIsAbnormal,
    isUploading,
    handleFileUpload,
    handleFileDelete,
    handleSubmit,
  } = useResultForm<ImagingFinding>({
    initialData: parseResultText(initialResultText, DEFAULT_FINDINGS, 'conclusion'),
    initialFileUrl,
    initialIsAbnormal,
    initialAbnormalNote,
    onSave,
  });

  return (
    <form id="clinical-result-form" onSubmit={handleSubmit} className="flex flex-col gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header Info */}
      <div className="bg-soft border border-primary/25 rounded-2xl p-4 flex items-center gap-4 text-primary">
        <div className="w-10 h-10 rounded-xl bg-card border border-primary/25 flex items-center justify-center text-primary">
          <ClockIcon size={20} />
        </div>
        <div className="text-sm">
          {t('forms.general.imagingTypeDesc')}
        </div>
      </div>

      <div className="w-full flex flex-col gap-8">
        <div className="w-full space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <ImagingParameterGrid form={form} disabled={isCompleted} />

            <div className="bg-card rounded-2xl border border-border p-8 flex flex-col justify-center items-center text-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-soft text-primary flex items-center justify-center">
                <MonitorIcon size={32} />
              </div>
              <div>
                <h3 className="text-sm font-bold text-foreground uppercase tracking-tight">{t('forms.general.imagingSectionTitle')}</h3>
                <p className="text-xs text-muted-foreground font-medium mt-1 leading-relaxed px-4">{t('forms.general.imagingSubtitle')}</p>
              </div>
            </div>
          </div>

          <ImagingReadingsGrid form={form} disabled={isCompleted} />
        </div>

        <div className="w-full space-y-6">
          <FormSection title={t('forms.general.imagingUploadSection')} accentColor="bg-avatar">
            <UploadCard 
              onFileSelect={handleFileUpload}
              onFileDelete={handleFileDelete}
              isUploading={isUploading}
              fileUrl={fileUrl}
              label={t('forms.general.imagingUploadLabel')}
              hint="DICOM, PNG, JPG (MAX 100MB)"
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
                  placeholder={t('forms.general.imagingPlaceholderClinicalNotes')}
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
