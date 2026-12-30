'use client';

import { useState, useEffect } from 'react';
import type { QueueRecord } from '@/features/queue/api/queue';
import { medicalRecordsApi, type VisitResultsResponse } from '@/features/medical-records/api/medical-records';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useErrorText } from '@/hooks/useErrorText';
import { VISIT_OUTCOMES, type VisitOutcome } from '@/features/visits/api/visits';

interface TabDiagnosisProps {
  item: QueueRecord;
  medicalRecord: VisitResultsResponse | null;
  onChange: () => void;
  isReadOnly?: boolean;
}

import { QuickSuggestions } from '../shared/ExamHelpers';
import { ICD10Autocomplete } from '../shared/ICD10Autocomplete';
import { useRecordedTexts } from '@/features/lab/hooks/useRecordedTexts';

export function TabDiagnosis({ item, medicalRecord, onChange, isReadOnly }: TabDiagnosisProps) {
  const t = useTranslations('emr.visit');
  const { options } = useRecordedTexts();
  const tShared = useTranslations('emr.visit.shared');
  
  const [formData, setFormData] = useState({
    diagnosisCode: '',
    diagnosisName: '',
    treatmentPlan: '',
    doctorNotes: '',
    outcome: '' as VisitOutcome | '',
    transferTo: '',
    transferReason: '',
  });
  const { errorText } = useErrorText();
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (medicalRecord) {
      setFormData({
        diagnosisCode: medicalRecord.diagnosisCode || '',
        diagnosisName: medicalRecord.diagnosisName || '',
        treatmentPlan: medicalRecord.treatmentPlan || '',
        doctorNotes: medicalRecord.doctorNotes || '',
        outcome: medicalRecord.outcome || '',
        transferTo: medicalRecord.transferTo || '',
        transferReason: medicalRecord.transferReason || '',
      });
    }
  }, [medicalRecord]);

  const updateField = (field: string, value: string) => {
    if (isReadOnly) return;
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    if (isReadOnly) return;
    try {
      setIsSubmitting(true);
      await medicalRecordsApi.saveDiagnosis(item.bookingId, {
        ...formData,
        outcome: formData.outcome || undefined,
      });
      toast.success(t('messages.saveSuccess'));
      onChange();
    } catch (error) {
      toast.error(t('messages.saveError'), { description: errorText(error) });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-5 animate-in fade-in duration-300">
      <div className="bg-card border border-border rounded-xl p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-primary"></div>
            <div className="text-xs font-medium text-foreground">{t('tabs.diagnosis')}</div>
            {isReadOnly && <span className="text-xs bg-warn-soft text-warn px-2 py-0.5 rounded-full font-bold ml-2">{tShared('readOnly')}</span>}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div className="col-span-1">
            <label className="block text-xs font-medium text-muted-ink mb-1.5">{t('diagnosis.icdCode')}</label>
            <ICD10Autocomplete 
              value={formData.diagnosisCode}
              onChange={(val) => updateField('diagnosisCode', val)}
              onSelect={(item) => {
                updateField('diagnosisCode', item.code);
                updateField('diagnosisName', item.name);
              }}
              placeholder={t('diagnosis.icdPlaceholder')}
              className="w-full text-xs px-3 py-2 border border-primary/25 rounded bg-soft focus:border-primary focus:outline-none transition-colors disabled:opacity-70 disabled:bg-surface"
              disabled={isReadOnly}
            />
          </div>
          <div className="col-span-1 md:col-span-2">
            <label className="block text-xs font-medium text-muted-ink mb-1.5">{t('diagnosis.diagnosis')}</label>
            <input 
              name="diagnosisName"
              value={formData.diagnosisName}
              onChange={(e) => updateField('diagnosisName', e.target.value)}
              placeholder={t('diagnosis.diagnosisPlaceholder')}
              className="w-full text-xs px-3 py-2 border border-primary/25 rounded bg-soft focus:border-primary focus:outline-none transition-colors disabled:opacity-70 disabled:bg-surface"
              disabled={isReadOnly}
            />
            {!isReadOnly && (
              <QuickSuggestions 
                suggestions={options('acutePharyngitis', 'allergicRhinitis', 'digestiveDisorder', 'hypertension', 'type2Diabetes', 'bodyAsthenia')} 
                onSelect={(s) => updateField('diagnosisName', s)}
                currentValue={formData.diagnosisName}
              />
            )}
          </div>
        </div>

        <div className="mb-4">
          <label className="block text-xs font-medium text-muted-ink mb-1.5">{t('diagnosis.treatment')}</label>
          <textarea 
            name="treatmentPlan"
            value={formData.treatmentPlan}
            onChange={(e) => updateField('treatmentPlan', e.target.value)}
            placeholder={t('diagnosis.treatmentPlaceholder')}
            rows={3}
            className="w-full text-xs px-3 py-2 border border-border rounded focus:border-primary focus:outline-none transition-colors resize-none disabled:opacity-70 disabled:bg-surface"
            disabled={isReadOnly}
          />
          {!isReadOnly && (
            <QuickSuggestions 
              suggestions={options('takeMedicineAsPrescribed', 'restAndLightDiet', 'limitFattyFoods', 'followupIfFeverPersists', 'drinkPlentyOfWater')} 
              onSelect={(s) => updateField('treatmentPlan', (formData.treatmentPlan ? `${formData.treatmentPlan}, ${s}` : s))}
            />
          )}
        </div>

        <div className="mb-5">
          <label className="block text-xs font-medium text-muted-ink mb-1.5">{t('diagnosis.doctorAdvice')}</label>
          <textarea 
            name="doctorNotes"
            value={formData.doctorNotes}
            onChange={(e) => updateField('doctorNotes', e.target.value)}
            placeholder={t('diagnosis.advicePlaceholder')}
            rows={2}
            className="w-full text-xs px-3 py-2 border border-border rounded focus:border-primary focus:outline-none transition-colors resize-none disabled:opacity-70 disabled:bg-surface"
            disabled={isReadOnly}
          />
          {!isReadOnly && (
            <QuickSuggestions 
              suggestions={options('avoidStayingUpLate', 'keepThroatWarm', 'gargleWithSaltWater')} 
              onSelect={(s) => updateField('doctorNotes', (formData.doctorNotes ? `${formData.doctorNotes}, ${s}` : s))}
            />
          )}
        </div>

        <div className="mb-5 grid gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <div className="mb-1.5 text-xs font-medium text-muted-ink">{t('diagnosis.outcome')}</div>
            <Select
              value={formData.outcome}
              onValueChange={(outcome) => updateField('outcome', outcome)}
              disabled={isReadOnly}
            >
              <SelectTrigger size="sm" className="w-full" aria-label={t('diagnosis.outcome')}>
                <SelectValue placeholder={t('diagnosis.outcomePlaceholder')} />
              </SelectTrigger>
              <SelectContent>
                {VISIT_OUTCOMES.map((outcome) => (
                  <SelectItem key={outcome} value={outcome}>
                    {t(`diagnosis.outcomes.${outcome}`)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {formData.outcome === 'WORSE_TRANSFERRED' &&
            (['transferTo', 'transferReason'] as const).map((field) => (
              <div key={field}>
                <label htmlFor={field} className="mb-1.5 block text-xs font-medium text-muted-ink">
                  {t(`diagnosis.${field}`)}
                </label>
                <Input
                  id={field}
                  value={formData[field]}
                  onChange={(e) => updateField(field, e.target.value)}
                  disabled={isReadOnly}
                />
              </div>
            ))}
        </div>

        {!isReadOnly && (
          <div className="flex justify-end">
            <Button 
              onClick={handleSave} 
              disabled={isSubmitting}
              className="bg-primary hover:bg-primary/90 text-primary-foreground font-medium text-xs h-9 px-5"
            >
              {isSubmitting ? t('diagnosis.saving') : t('diagnosis.save')}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
