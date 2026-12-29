'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { medicalRecordsApi, type VisitServiceOrder } from '@/features/medical-records/api/medical-records';
import { type SpecialistFindings } from '@/features/lab/types/specialist-findings.types';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { StethoscopeIcon, CheckCircleIcon, WarningIcon, PlayIcon } from '@phosphor-icons/react';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { ExaminationExtendedFields } from './ExaminationExtendedFields';

import { ScrollArea } from '@/components/ui/scroll-area';

interface ExaminationCenterFormProps {
  orders: VisitServiceOrder[];
  onSuccess: () => void;
}

export function ExaminationCenterForm({ orders, onSuccess }: ExaminationCenterFormProps) {
  const t = useTranslations('emr.visit.specialist');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resultText, setResultText] = useState('');
  const [isAbnormal, setIsAbnormal] = useState(false);
  const [abnormalNote, setAbnormalNote] = useState('');
  const [findings, setFindings] = useState<SpecialistFindings>({});

  const mainOrder = orders.find(o => o.status !== 'COMPLETED') || orders[0];

  const handleStart = async () => {
    if (!mainOrder) return;
    try {
      setIsSubmitting(true);
      await medicalRecordsApi.startSpecialistExamination(mainOrder.id);
      toast.success(t('toasts.startSuccess'));
      onSuccess(); // Refresh state
    } catch (err) {
      void err;
      toast.error(t('toasts.startError'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleComplete = async () => {
    if (!mainOrder) {
      toast.error(t('toasts.noOrderFound'));
      return;
    }
    if (!resultText.trim()) {
      toast.error(t('toasts.emptyResultError'));
      return;
    }

    try {
      setIsSubmitting(true);
      await medicalRecordsApi.completeSpecialistExamination(mainOrder.id, {
        resultText: resultText.trim(),
        isAbnormal,
        abnormalNote: isAbnormal ? abnormalNote.trim() : undefined,
        findings, // Include structured data
      });
      toast.success(t('toasts.sentToConsultant'));
      onSuccess();
    } catch (err) {
      void err;
      toast.error(t('toasts.genericSaveError'));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!mainOrder) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground gap-3">
        <StethoscopeIcon size={48} />
        <p>{t('noPendingServices')}</p>
      </div>
    );
  }

  const examFormType = (mainOrder.service as { examFormType?: string }).examFormType || 'GENERAL';

  return (
    <div className="flex-1 flex flex-col bg-card rounded-xl shadow-sm border border-border overflow-hidden relative mx-auto w-full min-h-0">

      {/* Form Header */}
      <div className="bg-surface px-6 py-4 border-b border-sidebar-border/50">
        <h2 className="text-[16px] font-bold text-foreground flex items-center gap-2">
          <StethoscopeIcon size={20} className="text-primary" weight="fill" />
          {mainOrder.service.name}: {t('resultFormTitle')}
        </h2>
      </div>

      {/* Dynamic Content */}
      <ScrollArea className="flex-1 min-h-0">
        <div className="px-6 py-5 space-y-6">
          {/* Specialty-specific fields (visual guidance) */}
          <ExaminationExtendedFields 
            examFormType={examFormType} 
            initialValue={findings}
            onChange={setFindings}
          />

          {/* Result Summary — controlled fields sent to backend */}
          <div className="border-t border-border pt-5 space-y-4">
            <h3 className="text-xs font-bold text-muted-ink">{t('resultSummaryTitle')}</h3>

            <div className="space-y-2">
              <Label className="text-xs font-semibold text-muted-ink">
                {t('resultLabel')} <span className="text-destructive">*</span>
              </Label>
              <Textarea
                rows={4}
                value={resultText}
                onChange={e => setResultText(e.target.value)}
                className="text-xs border-input min-h-[100px]"
                placeholder={t('resultPlaceholder')}
              />
            </div>

            <div className="flex items-center gap-3 bg-warn-soft p-3 rounded-lg border border-warn/25">
              <Checkbox
                id="isAbnormal"
                checked={isAbnormal}
                onCheckedChange={(checked) => setIsAbnormal(checked as boolean)}
                className="data-[state=checked]:bg-warn data-[state=checked]:border-warn"
              />
              <Label htmlFor="isAbnormal" className="text-xs font-semibold text-warn cursor-pointer">
                {t('abnormalCheckbox')}
              </Label>
            </div>

            {isAbnormal && (
              <div className="space-y-2">
                <Label className="text-xs font-semibold text-muted-ink flex items-center gap-1.5">
                  <WarningIcon size={14} className="text-warn" weight="fill" />
                  {t('abnormalNoteLabel')}
                </Label>
                <Textarea
                  rows={2}
                  value={abnormalNote}
                  onChange={e => setAbnormalNote(e.target.value)}
                  className="text-xs border-warn/25 min-h-[60px] focus-visible:ring-warn"
                  placeholder={t('abnormalNotePlaceholder')}
                />
              </div>
            )}
          </div>
        </div>
      </ScrollArea>

      {/* Sticky Footer */}
      <div className="bg-card px-6 py-4 border-t border-border flex justify-between items-center z-10 shadow-float">
        <div className="text-xs text-muted-foreground">
          {t('syncNotice')}
        </div>
        <div className="flex items-center gap-3">
          {mainOrder.status === 'PAID' ? (
            <Button
              className="text-xs h-[36px] bg-done hover:bg-done/90 shadow-sm"
              onClick={handleStart}
              disabled={isSubmitting}
            >
              <PlayIcon size={16} className="mr-1.5" />
              {isSubmitting ? t('starting') : t('startExamBtn')}
            </Button>
          ) : (
            <Button
              className="text-xs h-[36px] bg-primary hover:bg-primary/90 shadow-sm"
              onClick={handleComplete}
              disabled={isSubmitting || !resultText.trim()}
            >
              <CheckCircleIcon size={16} className="mr-1.5" />
              {isSubmitting ? t('saving') : t('finishBtn')}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
