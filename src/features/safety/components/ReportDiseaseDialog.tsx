'use client';

import { useTranslations } from 'next-intl';
import { ChoiceField, DateField, SelectField, TextField } from '@/components/core/fields';
import { Facts } from '@/components/core/Facts';
import { FormDialog } from '@/components/core/FormDialog';
import { Notice } from '@/components/core/Notice';
import { usePatientLine } from '@/components/clinic/Person';
import { useAction } from '@/hooks/useAction';
import { useApiData } from '@/hooks/useApiData';
import { useDoctorName } from '@/hooks/useDoctorName';
import { useForm } from '@/hooks/useForm';
import { useFormat } from '@/hooks/useFormat';
import { getClinicDateString } from '@/lib/utils/clinic-date';
import {
  CERTAINTIES,
  REPORT_WAYS,
  safetyApi,
  type DiseaseBoard,
  type DiseaseReport,
} from '../api/safety';

/** What the health station asks for on the phone. */
export function DiseaseFacts({ report }: { report: DiseaseReport }) {
  const t = useTranslations('diseases.facts');
  const format = useFormat();
  const line = usePatientLine();
  const doctorName = useDoctorName();
  const { visit, name, code } = report;
  const patient = visit.patientProfile;
  return (
    <Facts
      facts={[
        [t('disease'), <b key="disease">{`${code} ${name}`}</b>],
        [
          t('patient'),
          <div key="patient">
            <p className="font-semibold">{patient.fullName}</p>
            <p className="text-sm text-muted-foreground">{line(patient)}</p>
          </div>,
        ],
        [t('address'), patient.address || <span className="text-warn">{t('noAddress')}</span>],
        [t('phone'), patient.phone],
        [
          t('work'),
          [patient.occupation, patient.workplace].filter(Boolean).join(', ') || t('notWritten'),
        ],
        [t('visit'), [format.date(visit.visitDate), doctorName(visit.doctor.fullName)].join(', ')],
        [t('tests'), visit.orders.map(({ serviceName }) => serviceName).join(', ') || t('noTests')],
      ]}
    />
  );
}

/** Who is on the other end. The alert bar knows the case but not the number, so this asks itself. */
function Station({ station }: { station?: DiseaseBoard['station'] }) {
  const t = useTranslations('diseases.report');
  const { data } = useApiData<DiseaseBoard['station'] | null>(
    async () => station ?? (await safetyApi.diseases()).station,
    null,
    [],
  );
  if (!data) return null;
  if (!data.phone) return <Notice tone="warn" title={t('noStation')} />;
  return (
    <p>
      <b className="font-semibold">
        {data.name}, <a href={`tel:${data.phone.replace(/\s/g, '')}`}>{data.phone}</a>.
      </b>{' '}
      {t('call')}
    </p>
  );
}

interface ReportDiseaseDialogProps {
  report: DiseaseReport;
  station?: DiseaseBoard['station'];
  onClose: () => void;
  onDone: () => void;
}

export function ReportDiseaseDialog({
  report,
  station,
  onClose,
  onDone,
}: ReportDiseaseDialogProps) {
  const t = useTranslations('diseases');
  const { run, isBusy } = useAction();
  const [form, set] = useForm({
    onsetOn: '',
    certainty: '' as (typeof CERTAINTIES)[number] | '',
    exposure: '',
    how: 'PHONE' as (typeof REPORT_WAYS)[number],
    receivedBy: '',
  });

  const problem = () => {
    if (!form.onsetOn) return t('report.needOnset');
    if (!form.certainty) return t('report.needCertainty');
    return form.receivedBy.trim().length < 2 && t('report.needTo');
  };

  return (
    <FormDialog
      isOpen
      isWide
      onOpenChange={(isOpen) => !isOpen && onClose()}
      title={t('report.title')}
      submitLabel={t('report.save')}
      isBusy={isBusy}
      blocked={problem()}
      onSubmit={() => {
        const { certainty, exposure } = form;
        if (!certainty) return;
        void run(
          () =>
            safetyApi.diseaseReported(report.id, {
              ...form,
              certainty,
              exposure: exposure.trim() || undefined,
              receivedBy: form.receivedBy.trim(),
            }),
          { done: t('report.saved'), then: onDone },
        );
      }}
    >
      <Station station={station} />
      <div className="rounded-2xl bg-muted p-4">
        <DiseaseFacts report={report} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <DateField
          label={t('report.onset')}
          max={getClinicDateString()}
          value={form.onsetOn}
          onValueChange={(onsetOn) => set({ onsetOn })}
        />
        <ChoiceField
          label={t('report.certainty')}
          options={CERTAINTIES.map((value) => ({ value, label: t(`certainty.${value}`) }))}
          value={form.certainty}
          onValueChange={(certainty) => set({ certainty })}
        />
        <TextField
          className="sm:col-span-2"
          label={t('report.exposure')}
          rows={2}
          maxLength={1000}
          value={form.exposure}
          onValueChange={(exposure) => set({ exposure })}
        />
        <SelectField
          label={t('report.how')}
          options={REPORT_WAYS.map((value) => ({ value, label: t(`how.${value}`) }))}
          value={form.how}
          onValueChange={(how) => set({ how })}
        />
        <TextField
          label={t('report.to')}
          maxLength={200}
          value={form.receivedBy}
          onValueChange={(receivedBy) => set({ receivedBy })}
        />
      </div>
    </FormDialog>
  );
}
