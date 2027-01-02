'use client';

import { useTranslations } from 'next-intl';
import { Facts } from '@/components/core/Facts';
import { FormDialog } from '@/components/core/FormDialog';
import { Notice } from '@/components/core/Notice';
import { visitsApi, type RecordGaps } from '@/features/visits/api/visits';
import { useAction } from '@/hooks/useAction';
import { useDoctorName } from '@/hooks/useDoctorName';
import type { VisitDetail } from '@/types';

interface SignDialogProps {
  visit: VisitDetail;
  gaps: RecordGaps | null;
  onClose: () => void;
  onDone: (visit: VisitDetail) => void;
}

/** The last look before the record is closed for good. */
export function SignDialog({ visit, gaps, onClose, onDone }: SignDialogProps) {
  const t = useTranslations('consult.sign');
  const tField = useTranslations('consult.fields');
  const tSection = useTranslations('consult.sections');
  const tGap = useTranslations('consult.gaps');
  const tTransfer = useTranslations('consult.transfer');
  const doctorName = useDoctorName();
  const { run, isBusy } = useAction();
  const record = visit.medicalRecord;
  const medicines = record?.prescription?.items ?? [];
  const pending = visit.orders.filter(
    ({ progress }) => progress === 'IN_PROGRESS' || progress === 'AWAITING_APPROVAL',
  );
  const unexplained = visit.orders.filter(
    ({ isAbnormal, values, explanation }) =>
      (isAbnormal || values?.some((value) => value.isAbnormal)) && !explanation?.trim(),
  );
  const missing = gaps?.required ?? [];

  return (
    <FormDialog
      isOpen
      onOpenChange={(isOpen) => !isOpen && onClose()}
      title={t('title')}
      description={t('after')}
      submitLabel={t('confirm')}
      isBusy={isBusy}
      blocked={
        missing.length > 0 && t('missing', { list: missing.map((field) => tGap(field)).join(', ') })
      }
      onSubmit={() =>
        run(
          () =>
            visitsApi.sign(visit.id, {
              emergencyTransfer: !!record?.transferTo && !!record.transferLetter?.emergency,
            }),
          { done: t('done'), then: onDone },
        )
      }
    >
      <Facts
        facts={[
          [
            tField('diagnosisName'),
            [record?.diagnosisCode, record?.diagnosisName].filter(Boolean).join(' '),
          ],
          [
            tSection('prescription'),
            medicines.length
              ? medicines
                  .map(({ medicineName, quantity, unit }) => `${medicineName}, ${quantity} ${unit}`)
                  .join('; ')
              : t('noMedicine'),
          ],
        ]}
      />
      {pending.length > 0 && <Notice tone="warn" title={t('pending', { count: pending.length })} />}
      {unexplained.length > 0 && (
        <Notice
          tone="warn"
          title={t('unexplained', {
            list: unexplained.map(({ serviceName }) => serviceName).join(', '),
          })}
        />
      )}
      {!!gaps?.notifiable.length && (
        <Notice
          tone="warn"
          title={t('report', { list: gaps.notifiable.map(({ name }) => name).join(', ') })}
        />
      )}
      {record?.transferTo && (
        <Notice title={tTransfer('done', { place: record.transferTo })}>{t('transfer')}</Notice>
      )}
      <p className="text-sm text-muted-foreground">
        {t('signer', { name: doctorName(visit.doctor.fullName) })}
      </p>
    </FormDialog>
  );
}
