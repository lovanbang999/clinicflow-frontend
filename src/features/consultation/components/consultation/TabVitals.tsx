'use client';

import { useState, useEffect, useRef } from 'react';
import type { QueueRecord } from '@/features/queue/api/queue';
import { medicalRecordsApi, type VisitResultsResponse, type SaveSymptomsDto } from '@/features/medical-records/api/medical-records';
import { CheckIcon, WarningIcon } from '@phosphor-icons/react';
import { useFormat } from '@/hooks/useFormat';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';

interface TabVitalsProps {
  item: QueueRecord;
  medicalRecord: VisitResultsResponse | null;
  onChange: () => void;
  isReadOnly?: boolean;
}

import { NumericStepper, QuickSuggestions } from '../shared/ExamHelpers';
import { useRecordedTexts } from '@/features/lab/hooks/useRecordedTexts';

export function TabVitals({ item, medicalRecord, onChange, isReadOnly }: TabVitalsProps) {
  const formats = useFormat();
  const t = useTranslations('emr.visit');
  const { options } = useRecordedTexts();
  const [formData, setFormData] = useState<SaveSymptomsDto>({});

  const isDirtyRef = useRef(false);
  const [prevRecord, setPrevRecord] = useState(medicalRecord);
  const [lastSavedTime, setLastSavedTime] = useState<Date | null>(null);
  const [isSavingDraft, setIsSavingDraft] = useState(false);

  // Derive state from props during render phase to avoid cascading updates in effect
  if (medicalRecord !== prevRecord) {
    setPrevRecord(medicalRecord);
    if (medicalRecord) {
      setFormData({
        bloodPressure: medicalRecord.bloodPressure || '',
        heartRate: medicalRecord.heartRate || undefined,
        temperature: medicalRecord.temperature || undefined,
        spO2: medicalRecord.spO2 || undefined,
        weightKg: medicalRecord.weightKg || undefined,
        heightCm: medicalRecord.heightCm || undefined,
        chiefComplaint: medicalRecord.chiefComplaint || '',
        illnessHistory: medicalRecord.illnessHistory || '',
        additionalSymptoms: medicalRecord.additionalSymptoms || '',
        clinicalFindings: medicalRecord.clinicalFindings || '',
      });
    } else if (item.booking.patientProfile) {
       setFormData(prev => ({
         ...prev,
         weightKg: item.booking.patientProfile?.weightKg || undefined,
         heightCm: item.booking.patientProfile?.heightCm || undefined,
       }));
    }
  }

  // Isolated effect just to clear the ref safely after render
  useEffect(() => {
    isDirtyRef.current = false;
  }, [medicalRecord]);

  const handleChange = (field: keyof SaveSymptomsDto, value: string | number | undefined) => {
    if (isReadOnly) return;
    isDirtyRef.current = true;
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  useEffect(() => {
    if (!isDirtyRef.current) return;

    setIsSavingDraft(true);
    const timer = setTimeout(async () => {
      try {
        const finalData = { ...formData };
        if (finalData.weightKg && finalData.heightCm) {
          const heightM = finalData.heightCm / 100;
          finalData.bmi = parseFloat((finalData.weightKg / (heightM * heightM)).toFixed(1));
        }

        await medicalRecordsApi.saveSymptoms(item.bookingId, finalData);
        
        setLastSavedTime(new Date());
        
        isDirtyRef.current = false;
        onChange(); 
      } catch (error) {
        void error;
        toast.error(t('messages.saveError'));
      } finally {
        setIsSavingDraft(false);
      }
    }, 1000);

    return () => clearTimeout(timer);
  }, [formData, item.bookingId, onChange, t]);

  // Safe parsed values used for UI logic (like abnormal highlight)
  const bpParts = formData.bloodPressure?.split('/') || [];
  const sys = parseInt(bpParts[0]) || 0;
  const dia = parseInt(bpParts[1]) || 0;
  
  const isAbnormalBp = (sys > 0 && (sys > 140 || sys < 90)) || (dia > 0 && dia > 90);
  const isAbnormalHr = formData.heartRate && (formData.heartRate > 100 || formData.heartRate < 50);
  const isAbnormalTemp = formData.temperature && (formData.temperature > 37.5 || formData.temperature < 36);
  const isAbnormalSpo2 = formData.spO2 && formData.spO2 < 95;

  let bmiSpan = '—';
  let bmiCat = '';
  let isAbnormalBmi = false;
  if (formData.weightKg && formData.heightCm) {
    const h = formData.heightCm / 100;
    const bmi = formData.weightKg / (h * h);
    bmiSpan = bmi.toFixed(1);
    if (bmi < 18.5) { bmiCat = t('symptoms.bmi.underweight'); isAbnormalBmi = true; }
    else if (bmi < 23) bmiCat = t('symptoms.bmi.normal');
    else if (bmi < 25) { bmiCat = t('symptoms.bmi.overweight'); isAbnormalBmi = true; }
    else { bmiCat = t('symptoms.bmi.obese'); isAbnormalBmi = true; }
  }

  // Severe clinical risk threshold for Hypertensive Crisis
  const isBpCrisis = sys >= 180 || dia >= 120;

  return (
    <div className="flex flex-col gap-4 animate-in fade-in duration-300 h-full">
      {/* Severe Hypertensive Crisis Banner Alert */}
      {isBpCrisis && (
        <div className="bg-destructive-soft border-2 border-destructive text-destructive px-4 py-3 rounded-xl shadow-md flex items-start gap-3">
          <WarningIcon size={20} weight="fill" aria-hidden className="mt-0.5 shrink-0" />
          <div className="min-w-0">
            <h4 className="font-medium text-xs text-destructive">
              {t('symptoms.bpCrisisAlertTitle')}
            </h4>
            <p className="text-xs font-semibold mt-0.5">
              {t('symptoms.bpCrisisAlertDesc', { sys, dia })}
            </p>
          </div>
        </div>
      )}

      {/* Vitals Title & Draft Autosave status */}
      <div className="flex items-center justify-between mt-1">
        <h3 className="text-xs font-medium text-muted-foreground">
          {t('symptoms.vitals')}
        </h3>
        <div className="text-xs">
          {isSavingDraft ? (
            <span className="text-primary font-medium animate-pulse flex items-center gap-1.5 bg-soft px-2.5 py-1 rounded-lg border border-primary/25">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-primary animate-ping shrink-0"></span>
              {t('symptoms.saving')}
            </span>
          ) : lastSavedTime ? (
            <span className="text-done font-semibold flex items-center gap-1 bg-done-soft px-2.5 py-1 rounded-lg border border-done/25 shadow-sm">
              <CheckIcon size={14} aria-hidden /> {t('symptoms.draftSavedAt')} {formats.time(lastSavedTime)}
            </span>
          ) : null}
        </div>
      </div>

      {/* Vitals & Anthropometrics Grid */}
      <div className="flex-none grid grid-cols-[repeat(auto-fit,minmax(170px,1fr))] gap-2.5">
        {/* ROW 1: PRIMARY VITALS */}
        {/* BP */}
        <div className={`col-span-2 bg-card border rounded-xl p-3 shadow-sm transition-all duration-200 ${isAbnormalBp ? 'border-destructive/25 bg-destructive-soft' : 'border-border'}`}>
          <div className="mb-1.5">
            <span className="text-xs font-medium text-muted-foreground">{t('symptoms.bp')}</span>
            {!isReadOnly && (
              <QuickSuggestions 
                className="mt-0 gap-1"
                suggestions={['120/80', '110/70', '130/80', '140/90']}
                onSelect={(s) => handleChange('bloodPressure', s)}
                currentValue={formData.bloodPressure}
              />
            )}
          </div>
          <div className="flex items-center">
            <input 
              className={`bg-transparent text-[18px] font-bold text-foreground w-full focus:outline-none placeholder:text-muted-foreground ${isReadOnly ? 'cursor-not-allowed opacity-80' : ''}`}
              placeholder={isReadOnly ? '—' : '120/80'} 
              value={formData.bloodPressure || ''}
              onChange={(e) => handleChange('bloodPressure', e.target.value)}
              readOnly={isReadOnly}
            />
            <span className="text-xs font-semibold text-muted-foreground">mmHg</span>
          </div>
        </div>

        {/* Heart Rate */}
        <div className={`col-span-1 bg-card border rounded-xl p-3 shadow-sm transition-all duration-200 flex flex-col justify-between ${isAbnormalHr ? 'border-destructive/25 bg-destructive-soft' : 'border-border'}`}>
          <div className="mb-1.5">
            <span className="text-xs font-medium text-muted-foreground">{t('symptoms.heartRate')}</span>
            {!isReadOnly && (
              <QuickSuggestions 
                className="mt-0 gap-1 scale-90 origin-right"
                suggestions={['70', '80', '90']}
                onSelect={(s) => handleChange('heartRate', parseInt(s))}
                currentValue={formData.heartRate?.toString()}
              />
            )}
          </div>
          <div className="flex items-center justify-between mt-auto">
            <NumericStepper 
              className="scale-90 origin-left"
              value={formData.heartRate} 
              onChange={(val) => handleChange('heartRate', val ? parseFloat(val) : undefined)} 
              disabled={isReadOnly}
            />
            <span className="text-xs font-medium text-muted-foreground ml-1 whitespace-nowrap">{t('symptoms.heartRateUnit')}</span>
          </div>
        </div>

        {/* Temperature */}
        <div className={`col-span-1 bg-card border rounded-xl p-3 shadow-sm transition-all duration-200 flex flex-col justify-between ${isAbnormalTemp ? 'border-destructive/25 bg-destructive-soft' : 'border-border'}`}>
          <div className="mb-1.5">
            <span className="text-xs font-medium text-muted-foreground">{t('symptoms.temperature')}</span>
            {!isReadOnly && (
              <QuickSuggestions 
                className="mt-0 gap-1 scale-90 origin-right"
                suggestions={['36.5', '37', '37.5']}
                onSelect={(s) => handleChange('temperature', parseFloat(s))}
                currentValue={formData.temperature?.toString()}
              />
            )}
          </div>
          <div className="flex items-center justify-between mt-auto">
            <NumericStepper 
              className="scale-90 origin-left"
              value={formData.temperature} 
              step={0.1}
              onChange={(val) => handleChange('temperature', val ? parseFloat(val) : undefined)} 
              disabled={isReadOnly}
            />
            <span className="text-xs font-bold text-muted-foreground ml-1">°C</span>
          </div>
        </div>

        {/* ROW 2: ANTHROPOMETRICS & OTHERS */}
        {/* SpO2 */}
        <div className={`col-span-1 bg-card border rounded-xl p-3 shadow-sm transition-all duration-200 flex flex-col justify-between ${isAbnormalSpo2 ? 'border-destructive/25 bg-destructive-soft' : 'border-border'}`}>
          <div className="mb-1.5">
            <span className="text-xs font-medium text-muted-foreground">SpO₂</span>
            {!isReadOnly && (
              <QuickSuggestions 
                className="mt-0 gap-1 scale-90 origin-right"
                suggestions={['98', '99', '100']}
                onSelect={(s) => handleChange('spO2', parseInt(s))}
                currentValue={formData.spO2?.toString()}
              />
            )}
          </div>
          <div className="flex items-center justify-between mt-auto">
            <NumericStepper 
              className="scale-90 origin-left"
              value={formData.spO2} 
              min={0}
              max={100}
              onChange={(val) => handleChange('spO2', val ? parseFloat(val) : undefined)} 
              disabled={isReadOnly}
            />
            <span className="text-xs font-bold text-muted-foreground ml-1">%</span>
          </div>
        </div>

        {/* Weight */}
        <div className="col-span-1 bg-card border border-border rounded-xl p-3 shadow-sm flex flex-col justify-between">
          <div className="mb-1.5">
            <span className="text-xs font-medium text-muted-foreground">{t('symptoms.weight')}</span>
            {!isReadOnly && (
              <QuickSuggestions 
                className="mt-0 gap-1 scale-90 origin-right"
                suggestions={['50', '60', '70']}
                onSelect={(s) => handleChange('weightKg', parseInt(s))}
                currentValue={formData.weightKg?.toString()}
              />
            )}
          </div>
          <div className="flex items-center justify-between mt-auto">
            <NumericStepper 
              className="scale-90 origin-left"
              value={formData.weightKg} 
              onChange={(val) => handleChange('weightKg', val ? parseFloat(val) : undefined)} 
              disabled={isReadOnly}
            />
            <span className="text-xs font-medium text-muted-foreground ml-1">kg</span>
          </div>
        </div>

        {/* Height */}
        <div className="col-span-1 bg-card border border-border rounded-xl p-3 shadow-sm flex flex-col justify-between">
          <div className="mb-1.5">
            <span className="text-xs font-medium text-muted-foreground">{t('symptoms.height')}</span>
            {!isReadOnly && (
              <QuickSuggestions 
                className="mt-0 gap-1 scale-90 origin-right"
                suggestions={['155', '165', '170']}
                onSelect={(s) => handleChange('heightCm', parseInt(s))}
                currentValue={formData.heightCm?.toString()}
              />
            )}
          </div>
          <div className="flex items-center justify-between mt-auto">
            <NumericStepper 
              className="scale-90 origin-left"
              value={formData.heightCm} 
              onChange={(val) => handleChange('heightCm', val ? parseFloat(val) : undefined)} 
              disabled={isReadOnly}
            />
            <span className="text-xs font-medium text-muted-foreground ml-1">cm</span>
          </div>
        </div>

        {/* BMI integrated result */}
        <div className={`col-span-1 bg-card border rounded-xl p-3 shadow-sm flex flex-col justify-between transition-all duration-200 ${isAbnormalBmi ? 'bg-warn-soft border-warn/25' : 'border-border'}`}>
          <div className="text-xs font-medium text-muted-foreground">BMI</div>
          <div className="flex items-baseline gap-1.5 overflow-hidden">
            <span className="text-[16px] font-bold text-foreground">{bmiSpan}</span>
            <span className="text-xs font-medium text-muted-foreground truncate bg-muted px-1 py-0.5 rounded">
              {bmiCat || '—'}
            </span>
          </div>
        </div>
      </div>

      {/* Symptoms & Clinical Findings - Vertical Stack for more space */}
      <div className="flex flex-col gap-4">
        {/* Symptoms Section */}
        <div className="flex-none bg-card border border-border rounded-xl p-4 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-1.5 h-1.5 rounded-full bg-primary shadow-float"></div>
            <div className="text-xs font-medium text-foreground">{t('symptoms.header')}</div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1.5">{t('symptoms.chiefComplaint')}</label>
              <textarea 
                className={`w-full border rounded-lg p-2.5 text-xs min-h-[60px] transition-all resize-none ${isReadOnly ? 'bg-surface border-border text-muted-ink outline-none' : 'focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/25 border-border'}`}
                placeholder={isReadOnly ? '—' : t('symptoms.chiefComplaintPlaceholder')}
                value={formData.chiefComplaint || ''}
                onChange={(e) => handleChange('chiefComplaint', e.target.value)}
                readOnly={isReadOnly}
              />
              {!isReadOnly && (
                <QuickSuggestions 
                  className="gap-1 mt-1.5"
                  suggestions={options('fever', 'cough', 'headache', 'abdominalPain', 'tiredness', 'shortnessOfBreath', 'soreThroat', 'runnyNose')} 
                  onSelect={(s) => handleChange('chiefComplaint', (formData.chiefComplaint ? `${formData.chiefComplaint}, ${s}` : s))}
                />
              )}
            </div>
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1.5">{t('symptoms.additionalSymptoms')}</label>
              <textarea 
                className={`w-full border rounded-lg p-2.5 text-xs min-h-[60px] transition-all resize-none ${isReadOnly ? 'bg-surface border-border text-muted-ink outline-none' : 'focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/25 border-border'}`}
                placeholder={isReadOnly ? '—' : t('symptoms.additionalSymptomsPlaceholder')}
                value={formData.additionalSymptoms || ''}
                onChange={(e) => handleChange('additionalSymptoms', e.target.value)}
                readOnly={isReadOnly}
              />
              {!isReadOnly && (
                <QuickSuggestions 
                  className="gap-1 mt-1.5"
                  suggestions={options('dizziness', 'nausea', 'poorAppetite', 'insomnia', 'bodyAches', 'rash', 'constipation', 'diarrhoea')} 
                  onSelect={(s) => handleChange('additionalSymptoms', (formData.additionalSymptoms ? `${formData.additionalSymptoms}, ${s}` : s))}
                />
              )}
            </div>
            <div className="col-span-2">
              <label htmlFor="illnessHistory" className="block text-xs font-medium text-muted-foreground mb-1.5">{t('symptoms.illnessHistory')}</label>
              <textarea
                id="illnessHistory"
                className={`w-full border rounded-lg p-2.5 text-xs min-h-[60px] transition-all resize-none ${isReadOnly ? 'bg-surface border-border text-muted-ink outline-none' : 'focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/25 border-border'}`}
                placeholder={isReadOnly ? '—' : t('symptoms.illnessHistoryPlaceholder')}
                value={formData.illnessHistory || ''}
                onChange={(e) => handleChange('illnessHistory', e.target.value)}
                readOnly={isReadOnly}
              />
            </div>
          </div>
        </div>

        {/* Clinical Findings Section */}
        <div className="bg-card border border-border rounded-xl p-4 shadow-sm">
          <div className="flex-none flex items-center gap-2 mb-3">
            <div className="w-1.5 h-1.5 rounded-full bg-done shadow-float"></div>
            <div className="text-xs font-medium text-foreground">{t('symptoms.clinicalFindings')}</div>
          </div>
          <div className="flex-1 flex flex-col min-h-0">
            <textarea 
              className={`min-h-28 w-full border rounded-lg p-2.5 text-xs transition-all resize-none ${isReadOnly ? 'bg-surface border-border text-muted-ink outline-none' : 'focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/25 border-border'}`}
              placeholder={isReadOnly ? '—' : t('symptoms.clinicalFindingsPlaceholder')}
              value={formData.clinicalFindings || ''}
              onChange={(e) => handleChange('clinicalFindings', e.target.value)}
              readOnly={isReadOnly}
            />
            {!isReadOnly && (
              <QuickSuggestions 
                className="flex-none gap-1 mt-1.5"
                suggestions={options('regularHeartRhythmClearS1S2', 'lungsClearNoCrackles', 'abdomenSoftNotDistended', 'throatSlightlyRed', 'tonsilsNotSwollen')} 
                onSelect={(s) => handleChange('clinicalFindings', (formData.clinicalFindings ? `${formData.clinicalFindings}, ${s}` : s))}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
