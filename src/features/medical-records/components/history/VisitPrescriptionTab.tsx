import { useTranslations } from 'next-intl';
import { FileTextIcon, InfoIcon } from '@phosphor-icons/react';
import type { PatientHistoryItem } from '@/features/medical-records/types/history.types';

interface VisitPrescriptionTabProps {
  prescription: PatientHistoryItem['prescription'];
}

export function VisitPrescriptionTab({ prescription }: VisitPrescriptionTabProps) {
  const t = useTranslations('emr.history.tabs');
  return (
    <div className="space-y-4 animate-in fade-in duration-200">
      {!prescription?.items?.length ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-8 text-center text-slate-450 dark:text-slate-550">
          <FileTextIcon className="w-8 h-8 mx-auto mb-2 text-slate-350" />
          <p className="text-xs md:text-sm font-medium">{t('noPrescription')}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {prescription.notes && (
            <div className="bg-amber-500/5 border border-amber-500/10 rounded-2xl p-3 text-xs md:text-[13px] text-amber-700 dark:text-amber-400 font-medium flex items-start gap-1.5">
              <InfoIcon size={18} weight="fill" className="shrink-0" />
              <div>
                <span className="font-bold">{t('advice')}:</span> {prescription.notes}
              </div>
            </div>
          )}

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs md:text-sm">
                <thead>
                  <tr className="border-b border-slate-150 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950 text-slate-400 font-bold">
                    <th className="p-3 md:p-4">{t('medicine')}</th>
                    <th className="p-3 md:p-4">{t('dosage')}</th>
                    <th className="p-3 md:p-4 text-center">{t('days')}</th>
                    <th className="p-3 md:p-4 text-right">{t('quantity')}</th>
                  </tr>
                </thead>
                <tbody>
                  {prescription.items.map((item, idx) => (
                    <tr key={idx} className="border-b border-slate-100 dark:border-slate-800 last:border-0 hover:bg-slate-50/30 dark:hover:bg-slate-850/30 transition-colors">
                      <td className="p-3 md:p-4">
                        <p className="font-bold text-slate-800 dark:text-slate-100">{item.medicineName}</p>
                        {item.instructions && (
                          <p className="text-[13px] text-slate-500 mt-1">{t('usage')}: {item.instructions}</p>
                        )}
                      </td>
                      <td className="p-3 md:p-4 text-slate-600 dark:text-slate-400">
                        <span className="font-semibold">{item.dosage}</span> · <span>{item.frequency}</span>
                      </td>
                      <td className="p-3 md:p-4 text-center font-bold text-slate-700 dark:text-slate-300">
                        {item.durationDays ? t('dayCount', { count: item.durationDays }) : '—'}
                      </td>
                      <td className="p-3 md:p-4 text-right font-black text-slate-800 dark:text-white">
                        {item.quantity} {item.unit || t('unit')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
