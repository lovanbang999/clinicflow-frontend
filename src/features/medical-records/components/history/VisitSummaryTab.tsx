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
        <p className="text-[10px] text-slate-400 leading-none">{label}</p>
        <p className="text-[12px] md:text-[13px] font-bold text-slate-700 dark:text-slate-300 mt-1">{value} {unit}</p>
      </div>
    </div>
  );
}

function getVitals(visit: PatientHistoryItem, t: ReturnType<typeof useTranslations>): VitalItemProps[] {
  const vitals: VitalItemProps[] = [
    { label: t('bloodPressure'), value: visit.bloodPressure, unit: 'mmHg', icon: ActivityIcon, tone: 'bg-red-50 dark:bg-red-950/20 text-red-500' },
    { label: t('heartRate'), value: visit.heartRate, unit: t('heartRateUnit'), icon: HeartIcon, tone: 'bg-rose-50 dark:bg-rose-950/20 text-rose-500' },
    { label: t('temperature'), value: visit.temperature, unit: '°C', icon: ThermometerIcon, tone: 'bg-amber-50 dark:bg-amber-950/20 text-amber-500' },
    { label: 'SpO2', value: visit.spO2, unit: '%', icon: WindIcon, tone: 'bg-blue-50 dark:bg-blue-950/20 text-blue-500' },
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
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-4">
          <h4 className="text-[10px] md:text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-3">{t('vitals')}</h4>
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
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-4 space-y-3">
          <div>
            <h4 className="text-[10px] md:text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">{t('reason')}</h4>
            <p className="text-xs md:text-sm font-semibold text-slate-700 dark:text-slate-300 leading-relaxed">{visit.chiefComplaint || t('notRecorded')}</p>
          </div>
          {visit.doctorNotes && (
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
              <h4 className="text-[10px] md:text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">{t('advice')}</h4>
              <p className="text-xs md:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{visit.doctorNotes}</p>
            </div>
          )}
        </div>

        {/* ICD-10 & Treatment Plan */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-4 space-y-3">
          <div>
            <h4 className="text-[10px] md:text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">{t('diagnosis')}</h4>
            {visit.diagnosisName ? (
              <div className="mt-1.5 flex items-start gap-2">
                {visit.diagnosisCode && (
                  <span className="inline-block shrink-0 px-2 py-0.5 rounded-md text-[9px] font-bold bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300 mt-0.5">
                    {visit.diagnosisCode}
                  </span>
                )}
                <p className="text-xs md:text-sm font-bold text-slate-800 dark:text-white leading-relaxed">{visit.diagnosisName}</p>
              </div>
            ) : (
              <p className="text-xs md:text-sm text-slate-500 italic mt-1">{tEmr('history.timeline.noDiagnosis')}</p>
            )}
          </div>
          {visit.treatmentPlan && (
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
              <h4 className="text-[10px] md:text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">{t('treatment')}</h4>
              <p className="text-xs md:text-sm text-slate-600 dark:text-slate-400 leading-relaxed font-semibold">{visit.treatmentPlan}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
