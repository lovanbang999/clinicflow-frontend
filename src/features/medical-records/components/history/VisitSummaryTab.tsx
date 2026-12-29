import { useTranslations } from 'next-intl';
import { ActivityIcon, HeartIcon, ThermometerIcon, WindIcon, type Icon as PhosphorIcon } from '@phosphor-icons/react';
import { cn } from '@/lib/utils';
import type { PatientHistoryItem } from '@/features/medical-records/types/history.types';

interface VitalItemProps {
  label: string;
  value?: string;
  unit: string;
  icon: PhosphorIcon;
  tone: string;
}

function VitalItem({ label, value, unit, icon: Icon, tone }: VitalItemProps) {
  return (
    <div className="flex items-center gap-2.5">
      <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center shrink-0', tone)}>
        <Icon className="w-4 h-4" weight="fill" />
      </div>
      <div>
        <p className="text-xs text-muted-foreground leading-none">{label}</p>
        <p className="text-xs md:text-xs font-bold text-muted-ink mt-1">{value} {unit}</p>
      </div>
    </div>
  );
}

function getVitals(visit: PatientHistoryItem, t: ReturnType<typeof useTranslations>): VitalItemProps[] {
  const vitals: VitalItemProps[] = [
    { label: t('bloodPressure'), value: visit.bloodPressure, unit: 'mmHg', icon: ActivityIcon, tone: 'bg-destructive-soft text-destructive' },
    { label: t('heartRate'), value: visit.heartRate, unit: t('heartRateUnit'), icon: HeartIcon, tone: 'bg-destructive-soft text-destructive' },
    { label: t('temperature'), value: visit.temperature, unit: '°C', icon: ThermometerIcon, tone: 'bg-warn-soft text-warn' },
    { label: 'SpO2', value: visit.spO2, unit: '%', icon: WindIcon, tone: 'bg-soft text-primary' },
  ];
  return vitals.filter((vital) => vital.value);
}

export function VisitSummaryTab({ visit }: { visit: PatientHistoryItem }) {
  const tEmr = useTranslations('emr');
  const t = useTranslations('emr.history.summary');
  const vitals = getVitals(visit, t);

  return (
    <div className="space-y-4 animate-in fade-in duration-200">
      {/* Vitals */}
      {vitals.length > 0 && (
        <div className="bg-card border border-border rounded-2xl p-4">
          <h4 className="text-xs md:text-xs font-medium text-muted-foreground mb-3">{t('vitals')}</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {vitals.map((vital) => (
              <VitalItem key={vital.label} {...vital} />
            ))}
          </div>
        </div>
      )}

      {/* Diagnosis & Findings */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Chief complaint & clinical findings */}
        <div className="bg-card border border-border rounded-2xl p-4 space-y-3">
          <div>
            <h4 className="text-xs md:text-xs font-medium text-muted-foreground mb-1">{t('reason')}</h4>
            <p className="text-xs md:text-sm font-semibold text-muted-ink leading-relaxed">{visit.chiefComplaint || t('notRecorded')}</p>
          </div>
          {visit.doctorNotes && (
            <div className="pt-3 border-t border-border">
              <h4 className="text-xs md:text-xs font-medium text-muted-foreground mb-1">{t('advice')}</h4>
              <p className="text-xs md:text-sm text-muted-ink leading-relaxed">{visit.doctorNotes}</p>
            </div>
          )}
        </div>

        {/* ICD-10 & Treatment Plan */}
        <div className="bg-card border border-border rounded-2xl p-4 space-y-3">
          <div>
            <h4 className="text-xs md:text-xs font-medium text-muted-foreground mb-1">{t('diagnosis')}</h4>
            {visit.diagnosisName ? (
              <div className="mt-1.5 flex items-start gap-2">
                {visit.diagnosisCode && (
                  <span className="inline-block shrink-0 px-2 py-0.5 rounded-md text-xs font-bold bg-soft text-primary mt-0.5">
                    {visit.diagnosisCode}
                  </span>
                )}
                <p className="text-xs md:text-sm font-bold text-foreground leading-relaxed">{visit.diagnosisName}</p>
              </div>
            ) : (
              <p className="text-xs md:text-sm text-muted-foreground italic mt-1">{tEmr('history.timeline.noDiagnosis')}</p>
            )}
          </div>
          {visit.treatmentPlan && (
            <div className="pt-3 border-t border-border">
              <h4 className="text-xs md:text-xs font-medium text-muted-foreground mb-1">{t('treatment')}</h4>
              <p className="text-xs md:text-sm text-muted-ink leading-relaxed font-semibold">{visit.treatmentPlan}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
