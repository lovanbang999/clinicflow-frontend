import { useTranslations } from 'next-intl';
import { FileTextIcon, InfoIcon } from '@phosphor-icons/react';
import type { PatientHistoryItem } from '@/features/medical-records/types/history.types';
import { useMedicineUse } from '@/features/medical-records/hooks/useMedicineUse';

interface VisitPrescriptionTabProps {
  prescription: PatientHistoryItem['prescription'];
}

export function VisitPrescriptionTab({ prescription }: VisitPrescriptionTabProps) {
  const t = useTranslations('emr.history.tabs');
  const medicineUse = useMedicineUse();
  return (
    <div className="space-y-4 animate-in fade-in duration-200">
      {!prescription?.items?.length ? (
        <div className="bg-card border border-border rounded-2xl p-8 text-center text-muted-foreground">
          <FileTextIcon className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
          <p className="text-xs md:text-sm font-medium">{t('noPrescription')}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {prescription.notes && (
            <div className="bg-warn-soft border border-warn/25 rounded-2xl p-3 text-xs md:text-xs text-warn font-medium flex items-start gap-1.5">
              <InfoIcon size={18} weight="fill" className="shrink-0" />
              <div>
                <span className="font-bold">{t('advice')}:</span> {prescription.notes}
              </div>
            </div>
          )}

          <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs md:text-sm">
                <thead>
                  <tr className="border-b border-border bg-surface/50 text-muted-foreground font-bold">
                    <th className="p-3 md:p-4">{t('medicine')}</th>
                    <th className="p-3 md:p-4">{t('dosage')}</th>
                    <th className="p-3 md:p-4 text-center">{t('days')}</th>
                    <th className="p-3 md:p-4 text-right">{t('quantity')}</th>
                  </tr>
                </thead>
                <tbody>
                  {prescription.items.map((item, idx) => (
                    <tr key={idx} className="border-b border-border last:border-0 hover:bg-surface/30 transition-colors">
                      <td className="p-3 md:p-4">
                        <p className="font-bold text-foreground">{item.medicineName}</p>
                        {item.instructions && (
                          <p className="text-xs text-muted-foreground mt-1">{t('usage')}: {item.instructions}</p>
                        )}
                      </td>
                      <td className="p-3 md:p-4 text-muted-ink">
                        {medicineUse(item)}
                      </td>
                      <td className="p-3 md:p-4 text-center font-bold text-muted-ink">
                        {item.durationDays ? t('dayCount', { count: item.durationDays }) : '—'}
                      </td>
                      <td className="p-3 md:p-4 text-right font-bold text-foreground">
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
